import { useState } from 'react';
import { chineseLang } from '@/shared/lib/chinese';
import { Button } from '@/shared/ui/button';
import { ExercisePrompt } from './ExercisePrompt';
import { TILE_CLASS } from './styles';
import type { ExerciseInputProps } from './types';

export function OrderingInput({ exercise, disabled, onAnswerChange }: ExerciseInputProps<'ORDERING'>) {
  const { words, translation } = exercise.contentData;
  const [placed, setPlaced] = useState<readonly number[]>([]);

  const update = (next: readonly number[]) => {
    setPlaced(next);
    onAnswerChange(next.length === words.length ? { order: next.map((wordIndex) => words[wordIndex]) } : null);
  };

  const remaining = words.map((_, wordIndex) => wordIndex).filter((wordIndex) => !placed.includes(wordIndex));

  return (
    <div className="space-y-4">
      <ExercisePrompt text={exercise.prompt} />
      {translation && <p className="text-sm text-muted-foreground">Hint: {translation}</p>}

      <ol
        aria-label="Your sentence"
        className="flex min-h-14 flex-wrap items-center gap-2 rounded-lg border border-dashed border-border p-2"
      >
        {placed.length === 0 && (
          <li className="px-1 text-sm text-muted-foreground">Tap the words below to build the sentence.</li>
        )}
        {placed.map((wordIndex) => (
          <li key={wordIndex}>
            <button
              type="button"
              lang={chineseLang(words[wordIndex])}
              disabled={disabled}
              onClick={() => update(placed.filter((current) => current !== wordIndex))}
              className={TILE_CLASS}
              aria-label={`${words[wordIndex]}. Press to remove`}
            >
              {words[wordIndex]}
            </button>
          </li>
        ))}
      </ol>

      <ul className="flex flex-wrap gap-2" aria-label="Available words">
        {remaining.map((wordIndex) => (
          <li key={wordIndex}>
            <button
              type="button"
              lang={chineseLang(words[wordIndex])}
              disabled={disabled}
              onClick={() => update([...placed, wordIndex])}
              className={TILE_CLASS}
            >
              {words[wordIndex]}
            </button>
          </li>
        ))}
      </ul>

      {placed.length > 0 && !disabled && (
        <Button type="button" variant="ghost" size="sm" onClick={() => update([])}>
          Clear
        </Button>
      )}
    </div>
  );
}