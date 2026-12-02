import { useState } from 'react';
import { chineseLang } from '@/shared/lib/chinese';
import { cn } from '@/shared/lib/utils';
import { ExercisePrompt } from './ExercisePrompt';
import { TILE_CLASS } from './styles';
import type { ExerciseInputProps } from './types';

export function MatchingInput({ exercise, disabled, onAnswerChange }: ExerciseInputProps<'MATCHING'>) {
  const { leftItems, rightItems } = exercise.contentData;
  const [matches, setMatches] = useState<ReadonlyMap<number, number>>(new Map());
  const [activeLeft, setActiveLeft] = useState<number | null>(null);
  const matchedRight = new Set(matches.values());

  const commit = (next: ReadonlyMap<number, number>) => {
    setMatches(next);
    if (next.size < leftItems.length) {
      onAnswerChange(null);
      return;
    }
    const pairs = [...next].map(([left, right]) => [leftItems[left], rightItems[right]] as const);
    onAnswerChange({ matches: Object.fromEntries(pairs) });
  };

  const pressLeft = (leftIndex: number) => {
    if (matches.has(leftIndex)) {
      const next = new Map(matches);
      next.delete(leftIndex);
      commit(next);
      return;
    }
    setActiveLeft(activeLeft === leftIndex ? null : leftIndex);
  };

  const pressRight = (rightIndex: number) => {
    if (activeLeft === null) {
      return;
    }
    commit(new Map(matches).set(activeLeft, rightIndex));
    setActiveLeft(null);
  };

  return (
    <div className="space-y-4">
      <ExercisePrompt text={exercise.prompt} />
      <p className="text-sm text-muted-foreground">
        Select an item on the left, then pick its match on the right. Select a matched item again to undo it.
      </p>

      <div className="grid grid-cols-2 gap-4">
        <ul className="space-y-2" aria-label="Items to match">
          {leftItems.map((item, leftIndex) => {
            const partner = matches.get(leftIndex);
            return (
              <li key={leftIndex}>
                <button
                  type="button"
                  disabled={disabled}
                  aria-pressed={activeLeft === leftIndex}
                  onClick={() => pressLeft(leftIndex)}
                  className={cn(
                    TILE_CLASS,
                    'w-full text-left',
                    activeLeft === leftIndex && 'border-primary bg-primary/10',
                    partner !== undefined && 'border-student/50 bg-student/5',
                  )}
                >
                  <span lang={chineseLang(item)}>{item}</span>
                  {partner !== undefined && (
                    <span lang={chineseLang(rightItems[partner])} className="mt-1 block text-sm text-muted-foreground">
                      → {rightItems[partner]}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        <ul className="space-y-2" aria-label="Possible matches">
          {rightItems.map((item, rightIndex) => (
            <li key={rightIndex}>
              <button
                type="button"
                lang={chineseLang(item)}
                disabled={disabled || activeLeft === null || matchedRight.has(rightIndex)}
                onClick={() => pressRight(rightIndex)}
                className={cn(TILE_CLASS, 'w-full text-left', matchedRight.has(rightIndex) && 'opacity-40')}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}