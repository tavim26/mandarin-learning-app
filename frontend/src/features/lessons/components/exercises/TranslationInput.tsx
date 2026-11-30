import { useState } from 'react';
import { Textarea } from '@/shared/ui/textarea';
import { ExercisePrompt } from './ExercisePrompt';
import type { ExerciseInputProps } from './types';

const MAX_LENGTH = 500;

export function TranslationInput({ exercise, disabled, onAnswerChange }: ExerciseInputProps<'TRANSLATION'>) {
  const [value, setValue] = useState('');

  const change = (next: string) => {
    setValue(next);
    const translation = next.trim();
    onAnswerChange(translation === '' ? null : { translation });
  };

  return (
    <div className="space-y-4">
      <ExercisePrompt text={exercise.prompt} />
      <Textarea
        value={value}
        onChange={(event) => change(event.target.value)}
        disabled={disabled}
        rows={3}
        maxLength={MAX_LENGTH}
        placeholder="Type your translation"
        aria-label="Your translation"
      />
    </div>
  );
}