// src/features/teacher-content/model/exerciseForm.ts
import { z } from 'zod';
import { countBlanks } from '@/shared/lib/blanks';
import { EXERCISE_TYPES } from './exerciseTypes';
import type { AuthoredExercise, ExerciseRequest } from './types';


export const NO_DIFFICULTY = 'none';
export const DIFFICULTY_VALUES = ['1', '2', '3', '4', '5'] as const;

export const EXERCISE_LIMITS = {
  prompt: 2000,
  text: 500,
  options: { min: 2, max: 6 },
  accepted: { min: 1, max: 10 },
  blanks: { min: 1, max: 10 },
  pairs: { min: 2, max: 10 },
  words: { min: 2, max: 20 },
} as const;

const textItem = z.object({ value: z.string() });
const pairItem = z.object({ left: z.string(), right: z.string() });


const exerciseObject = z.object({
  type: z.enum(EXERCISE_TYPES),
  prompt: z
    .string()
    .trim()
    .min(1, 'The prompt is required.')
    .max(EXERCISE_LIMITS.prompt, `The prompt must not exceed ${EXERCISE_LIMITS.prompt} characters.`),
  difficulty: z.enum([NO_DIFFICULTY, ...DIFFICULTY_VALUES]),
  options: z.array(textItem),
  correctIndex: z.string(),
  accepted: z.array(textItem),
  blanks: z.array(textItem),
  pairs: z.array(pairItem),
  words: z.array(textItem),
  hint: z.string().trim().max(EXERCISE_LIMITS.text, `The hint must not exceed ${EXERCISE_LIMITS.text} characters.`),
});

export type ExerciseFormValues = z.infer<typeof exerciseObject>;

type Fail = (path: (string | number)[], message: string) => void;

function checkText(value: string, path: (string | number)[], fail: Fail): string {
  const text = value.trim();
  if (text.length === 0) {
    fail(path, 'This field cannot be empty.');
  } else if (text.length > EXERCISE_LIMITS.text) {
    fail(path, `Must not exceed ${EXERCISE_LIMITS.text} characters.`);
  }
  return text;
}

function checkTexts(items: readonly { value: string }[], key: string, fail: Fail): string[] {
  return items.map((item, index) => checkText(item.value, [key, index, 'value'], fail));
}

function requireAtLeast(count: number, min: number, key: string, noun: string, fail: Fail): void {
  if (count < min) {
    fail([key], `Add at least ${min} ${noun}.`);
  }
}

function failDuplicates(
  values: readonly string[],
  pathFor: (index: number) => (string | number)[],
  message: string,
  fail: Fail,
): void {
  const seen = new Set<string>();
  values.forEach((value, index) => {
    if (value.length === 0) {
      return;
    }
    if (seen.has(value)) {
      fail(pathFor(index), message);
    }
    seen.add(value);
  });
}

export const exerciseSchema = exerciseObject.superRefine((values, ctx) => {
  const fail: Fail = (path, message) => ctx.addIssue({ code: 'custom', message, path });

  switch (values.type) {
    case 'MULTIPLE_CHOICE': {
      const options = checkTexts(values.options, 'options', fail);
      requireAtLeast(options.length, EXERCISE_LIMITS.options.min, 'options', 'options', fail);
      failDuplicates(options, (index) => ['options', index, 'value'], 'Options must differ from each other.', fail);
      const correct = Number(values.correctIndex);
      if (!Number.isInteger(correct) || correct < 0 || correct >= values.options.length) {
        fail(['correctIndex'], 'Mark the correct option.');
      }
      break;
    }
    case 'TRANSLATION': {
      const accepted = checkTexts(values.accepted, 'accepted', fail);
      requireAtLeast(accepted.length, EXERCISE_LIMITS.accepted.min, 'accepted', 'accepted translation', fail);
      break;
    }
    case 'FILL_BLANK': {
      const blanks = checkTexts(values.blanks, 'blanks', fail);
      requireAtLeast(blanks.length, EXERCISE_LIMITS.blanks.min, 'blanks', 'answer', fail);
      const markers = countBlanks(values.prompt);
      if (markers !== blanks.length) {
        fail(
          ['prompt'],
          `The sentence has ${markers} blank${markers === 1 ? '' : 's'} but you gave ${blanks.length} answer${blanks.length === 1 ? '' : 's'}. They must match.`,
        );
      }
      break;
    }
    case 'MATCHING': {
      requireAtLeast(values.pairs.length, EXERCISE_LIMITS.pairs.min, 'pairs', 'pairs', fail);
      const lefts = values.pairs.map((pair, index) => checkText(pair.left, ['pairs', index, 'left'], fail));
      const rights = values.pairs.map((pair, index) => checkText(pair.right, ['pairs', index, 'right'], fail));
      // The student's answer is a map keyed by the left text, and equal right texts cannot be told apart.
      failDuplicates(lefts, (index) => ['pairs', index, 'left'], 'Left items must differ from each other.', fail);
      failDuplicates(rights, (index) => ['pairs', index, 'right'], 'Right items must differ from each other.', fail);
      break;
    }
    case 'ORDERING': {
      const words = checkTexts(values.words, 'words', fail);
      requireAtLeast(words.length, EXERCISE_LIMITS.words.min, 'words', 'words', fail);
      break;
    }
  }
});

const items = (values: readonly string[]) => values.map((value) => ({ value }));
const emptyItems = (count: number) => Array.from({ length: count }, () => ({ value: '' }));

function toDifficultyValue(difficulty: number | null): ExerciseFormValues['difficulty'] {
  return DIFFICULTY_VALUES.find((value) => Number(value) === difficulty) ?? NO_DIFFICULTY;
}

export function exerciseDefaults(exercise: AuthoredExercise | null): ExerciseFormValues {
  const blank: ExerciseFormValues = {
    type: 'MULTIPLE_CHOICE',
    prompt: '',
    difficulty: NO_DIFFICULTY,
    options: emptyItems(EXERCISE_LIMITS.options.min),
    correctIndex: '0',
    accepted: emptyItems(EXERCISE_LIMITS.accepted.min),
    blanks: emptyItems(EXERCISE_LIMITS.blanks.min),
    pairs: Array.from({ length: EXERCISE_LIMITS.pairs.min }, () => ({ left: '', right: '' })),
    words: emptyItems(EXERCISE_LIMITS.words.min),
    hint: '',
  };
  if (exercise === null) {
    return blank;
  }

  const common = {
    ...blank,
    type: exercise.type,
    prompt: exercise.prompt,
    difficulty: toDifficultyValue(exercise.difficulty),
  };

  switch (exercise.type) {
    case 'MULTIPLE_CHOICE':
      return {
        ...common,
        options: items(exercise.contentData.options),
        correctIndex: String(exercise.contentData.correctIndex),
      };
    case 'TRANSLATION':
      return { ...common, accepted: items(exercise.contentData.acceptedAnswers) };
    case 'FILL_BLANK':
      return { ...common, blanks: items(exercise.contentData.correctAnswers) };
    case 'MATCHING':
      return { ...common, pairs: exercise.contentData.pairs.map(({ left, right }) => ({ left, right })) };
    case 'ORDERING':
      return {
        ...common,
        words: items(exercise.contentData.correctOrder),
        hint: exercise.contentData.translation ?? '',
      };
  }
}

const trimmed = (list: readonly { value: string }[]) => list.map((item) => item.value.trim());

export function toExerciseRequest(lessonId: number, values: ExerciseFormValues): ExerciseRequest {
  const base = {
    lessonId,
    prompt: values.prompt,
    difficulty: values.difficulty === NO_DIFFICULTY ? null : Number(values.difficulty),
  };

  switch (values.type) {
    case 'MULTIPLE_CHOICE':
      return {
        ...base,
        type: 'MULTIPLE_CHOICE',
        contentData: { options: trimmed(values.options), correctIndex: Number(values.correctIndex) },
      };
    case 'TRANSLATION':
      return { ...base, type: 'TRANSLATION', contentData: { acceptedAnswers: trimmed(values.accepted) } };
    case 'FILL_BLANK':
      return { ...base, type: 'FILL_BLANK', contentData: { correctAnswers: trimmed(values.blanks) } };
    case 'MATCHING':
      return {
        ...base,
        type: 'MATCHING',
        contentData: { pairs: values.pairs.map((pair) => ({ left: pair.left.trim(), right: pair.right.trim() })) },
      };
    case 'ORDERING': {
      const order = trimmed(values.words);
      return {
        ...base,
        type: 'ORDERING',
        contentData: {
          words: order,
          correctOrder: order,
          ...(values.hint ? { translation: values.hint } : {}),
        },
      };
    }
  }
}