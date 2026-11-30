import type { ReactNode } from 'react';
import type { Exercise, SubmittedAnswer } from '@/features/content';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { FillBlankInput } from './FillBlankInput';
import { MatchingInput } from './MatchingInput';
import { MultipleChoiceInput } from './MultipleChoiceInput';
import { OrderingInput } from './OrderingInput';
import { TranslationInput } from './TranslationInput';

interface ExerciseViewProps {
  exercise: Exercise;
  disabled: boolean;
  onAnswerChange: (answer: SubmittedAnswer | null) => void;
}

function unsupported(exercise: never): ReactNode {
  const { type } = exercise as { type: string };
  return <ErrorAlert message={`This exercise type is not supported yet (${type}).`} />;
}


export function ExerciseView({ exercise, disabled, onAnswerChange }: ExerciseViewProps) {
  switch (exercise.type) {
    case 'MULTIPLE_CHOICE':
      return <MultipleChoiceInput exercise={exercise} disabled={disabled} onAnswerChange={onAnswerChange} />;
    case 'TRANSLATION':
      return <TranslationInput exercise={exercise} disabled={disabled} onAnswerChange={onAnswerChange} />;
    case 'FILL_BLANK':
      return <FillBlankInput exercise={exercise} disabled={disabled} onAnswerChange={onAnswerChange} />;
    case 'MATCHING':
      return <MatchingInput exercise={exercise} disabled={disabled} onAnswerChange={onAnswerChange} />;
    case 'ORDERING':
      return <OrderingInput exercise={exercise} disabled={disabled} onAnswerChange={onAnswerChange} />;
    default:
      return unsupported(exercise);
  }
}