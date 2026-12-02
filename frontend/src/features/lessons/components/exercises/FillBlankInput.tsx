import { Fragment, useState } from 'react';
import { chineseLang } from '@/shared/lib/chinese';
import { cn } from '@/shared/lib/utils';
import { ExercisePrompt } from './ExercisePrompt';
import { TILE_CLASS } from './styles';
import type { ExerciseInputProps } from './types';
import { BLANK_PATTERN } from '@/shared/lib/blanks';



export function FillBlankInput({ exercise, disabled, onAnswerChange }: ExerciseInputProps<'FILL_BLANK'>) {
  const { wordBank } = exercise.contentData;
  // Slots hold indexes into the word bank, not words, so duplicate words stay distinguishable.
  const [slots, setSlots] = useState<readonly (number | null)[]>(() => wordBank.map(() => null));
  const usedWords = new Set(slots);

  const update = (next: readonly (number | null)[]) => {
    setSlots(next);
    const answers = next.flatMap((wordIndex) => (wordIndex === null ? [] : [wordBank[wordIndex]]));
    onAnswerChange(answers.length === wordBank.length ? { answers } : null);
  };

  const fillNextSlot = (wordIndex: number) => {
    const free = slots.indexOf(null);
    if (free !== -1) {
      update(slots.map((current, slotIndex) => (slotIndex === free ? wordIndex : current)));
    }
  };

  const clearSlot = (slotIndex: number) =>
    update(slots.map((current, index) => (index === slotIndex ? null : current)));

  const renderSlot = (slotIndex: number) => {
    const wordIndex = slots[slotIndex];
    const word = wordIndex === null ? null : wordBank[wordIndex];
    return (
      <button
        type="button"
        disabled={disabled || word === null}
        onClick={() => clearSlot(slotIndex)}
        aria-label={word === null ? `Blank ${slotIndex + 1}, empty` : `Blank ${slotIndex + 1}: ${word}. Press to remove`}
        lang={word === null ? undefined : chineseLang(word)}
        className={cn(
          'mx-1 inline-flex min-h-9 min-w-16 items-center justify-center rounded-md border-b-2 px-3 align-middle text-base transition-colors outline-none',
          'focus-visible:ring-3 focus-visible:ring-ring/50',
          word === null ? 'border-border bg-muted/50' : 'border-primary bg-primary/10 hover:bg-primary/20',
        )}
      >
        {word ?? '\u00A0'}
      </button>
    );
  };

  const segments = exercise.prompt.split(BLANK_PATTERN);
  const isInline = segments.length - 1 === wordBank.length;

  return (
    <div className="space-y-6">
      {isInline ? (
        <p lang={chineseLang(exercise.prompt)} className="text-lg leading-[2.6] font-medium md:text-xl">
          {segments.map((segment, index) => (
            <Fragment key={index}>
              {segment}
              {index < wordBank.length && renderSlot(index)}
            </Fragment>
          ))}
        </p>
      ) : (
        <div className="space-y-3">
          <ExercisePrompt text={exercise.prompt} />
          <div className="flex flex-wrap gap-2">
            {slots.map((_, slotIndex) => (
              <Fragment key={slotIndex}>{renderSlot(slotIndex)}</Fragment>
            ))}
          </div>
        </div>
      )}

      <ul className="flex flex-wrap gap-2" aria-label="Word bank">
        {wordBank.map((word, wordIndex) => (
          <li key={wordIndex}>
            <button
              type="button"
              lang={chineseLang(word)}
              disabled={disabled || usedWords.has(wordIndex)}
              onClick={() => fillNextSlot(wordIndex)}
              className={TILE_CLASS}
            >
              {word}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}