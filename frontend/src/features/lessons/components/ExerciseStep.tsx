import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import type { Exercise, SubmittedAnswer } from '@/features/content';
import { useSubmitAttempt, type ExerciseAttempt } from '@/features/progress';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { Spinner } from '@/shared/components/Spinner';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { EXERCISE_TYPE_LABELS } from '../model/exerciseTypes';
import { ExerciseView } from './exercises/ExerciseView';
import { FeedbackPanel } from './FeedbackPanel';

interface ExerciseStepProps {
  exercise: Exercise;
  checked: ExerciseAttempt | null;
  isLast: boolean;
  onChecked: (attempt: ExerciseAttempt) => void;
  onRetry: () => void;
  onNext: () => void;
}


export function ExerciseStep({ exercise, checked, isLast, onChecked, onRetry, onNext }: ExerciseStepProps) {
  const [answer, setAnswer] = useState<SubmittedAnswer | null>(null);
  const { mutate, isPending, isError, error } = useSubmitAttempt();

  const check = () => {
    if (answer === null || isPending) {
      return;
    }
    mutate({ exerciseId: exercise.id, submittedAnswer: answer }, { onSuccess: onChecked });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Badge variant="secondary">{EXERCISE_TYPE_LABELS[exercise.type]}</Badge>
        <ExerciseView
          exercise={exercise}
          disabled={isPending || checked !== null}
          onAnswerChange={setAnswer}
        />
      </div>

      {isError && <ErrorAlert message={`Your answer was not checked: ${error.message} Try again.`} />}

      {checked ? (
        <>
          <FeedbackPanel attempt={checked} />
          <div className="flex flex-wrap justify-end gap-2">
            {!checked.isCorrect && (
              <Button variant="outline" onClick={onRetry}>
                <RotateCcw aria-hidden />
                Try again
              </Button>
            )}
            <Button onClick={onNext}>
              {isLast ? 'Finish' : 'Continue'}
              <ArrowRight aria-hidden />
            </Button>
          </div>
        </>
      ) : (
        <div className="flex justify-end">
          <Button onClick={check} disabled={answer === null || isPending}>
            {isPending && <Spinner className="size-4 text-primary-foreground" label="Checking your answer" />}
            Check
          </Button>
        </div>
      )}
    </div>
  );
}