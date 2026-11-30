import { useId, useState } from 'react';
import { chineseLang } from '@/shared/lib/chinese';
import { cn } from '@/shared/lib/utils';
import { ExercisePrompt } from './ExercisePrompt';
import type { ExerciseInputProps } from './types';

export function MultipleChoiceInput({ exercise, disabled, onAnswerChange }: ExerciseInputProps<'MULTIPLE_CHOICE'>) {
  const [selected, setSelected] = useState<number | null>(null);
  const groupName = useId();

  const select = (index: number) => {
    setSelected(index);
    onAnswerChange({ selectedIndex: index });
  };

  return (
    <div className="space-y-4">
      <ExercisePrompt text={exercise.prompt} />
      {/* Native radios (visually hidden) give arrow-key navigation and screen reader support for free. */}
      <fieldset className="space-y-2" disabled={disabled}>
        <legend className="sr-only">Answer options</legend>
        {exercise.contentData.options.map((option, index) => (
          <label
            key={index}
            className={cn(
              'flex cursor-pointer items-center rounded-lg border border-border bg-card px-4 py-3 text-base transition-colors',
              'hover:bg-muted has-checked:border-primary has-checked:bg-primary/10',
              'has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-disabled:cursor-default has-disabled:opacity-70',
            )}
          >
            <input
              type="radio"
              name={groupName}
              className="sr-only"
              checked={selected === index}
              onChange={() => select(index)}
            />
            <span lang={chineseLang(option)}>{option}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}