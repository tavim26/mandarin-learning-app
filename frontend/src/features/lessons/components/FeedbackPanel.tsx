import { CircleCheck, CircleX } from 'lucide-react';
import type { ExerciseAttempt } from '@/features/progress';
import { cn } from '@/shared/lib/utils';

type Tone = 'correct' | 'partial' | 'wrong';

const TONES: Record<Tone, { title: string; className: string }> = {
  correct: { title: 'Correct!', className: 'border-student/30 bg-student/5 text-student' },
  partial: { title: 'Partly correct', className: 'border-sm2-learning/30 bg-sm2-learning/5 text-sm2-learning' },
  wrong: { title: 'Not quite', className: 'border-destructive/30 bg-destructive/5 text-destructive' },
};

function toneOf(attempt: ExerciseAttempt): Tone {
  if (attempt.isCorrect) {
    return 'correct';
  }
  return attempt.score > 0 ? 'partial' : 'wrong';
}

export function FeedbackPanel({ attempt }: { attempt: ExerciseAttempt }) {
  const tone = toneOf(attempt);
  const { title, className } = TONES[tone];
  const Icon = tone === 'wrong' ? CircleX : CircleCheck;

  return (
    <div role="status" className={cn('flex gap-3 rounded-lg border p-4', className)}>
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div className="space-y-1">
        <p className="font-semibold">
          {title}
          {tone === 'partial' && ` · ${Math.round(attempt.score)}%`}
        </p>
        {attempt.feedbackText && <p className="text-sm text-foreground">{attempt.feedbackText}</p>}
      </div>
    </div>
  );
}