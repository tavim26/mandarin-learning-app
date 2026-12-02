// src/features/teacher-content/model/exerciseTypes.ts
import { ArrowDownUp, Languages, Link2, ListChecks, TextCursorInput, type LucideIcon } from 'lucide-react';
import type { ExerciseType } from '@/features/content';

export const EXERCISE_TYPES = ['MULTIPLE_CHOICE', 'TRANSLATION', 'FILL_BLANK', 'MATCHING', 'ORDERING'] as const;

interface ExerciseTypeMeta {
  label: string;
  description: string;
  icon: LucideIcon;
  promptLabel: string;
  promptHelp?: string;
}

export const EXERCISE_TYPE_META: Record<ExerciseType, ExerciseTypeMeta> = {
  MULTIPLE_CHOICE: {
    label: 'Multiple choice',
    description: 'The student picks the correct option.',
    icon: ListChecks,
    promptLabel: 'Question',
  },
  TRANSLATION: {
    label: 'Translation',
    description: 'The student types a translation of the prompt.',
    icon: Languages,
    promptLabel: 'Text to translate',
  },
  FILL_BLANK: {
    label: 'Fill in the blanks',
    description: 'The student fills the blanks from a word bank.',
    icon: TextCursorInput,
    promptLabel: 'Sentence with blanks',
    promptHelp: 'Mark every blank with ____ (two or more underscores) or ( ).',
  },
  MATCHING: {
    label: 'Matching',
    description: 'The student connects each item on the left with its pair on the right.',
    icon: Link2,
    promptLabel: 'Instruction',
  },
  ORDERING: {
    label: 'Sentence ordering',
    description: 'The student arranges shuffled words into the correct order.',
    icon: ArrowDownUp,
    promptLabel: 'Instruction',
  },
};