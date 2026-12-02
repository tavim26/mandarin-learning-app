import { CircleCheck, Trophy } from 'lucide-react';
import Confetti from 'react-confetti';
import { Link } from 'react-router';
import type { Lesson } from '@/features/content';
import { useLessonProgressMap } from '@/features/progress';
import { Spinner } from '@/shared/components/Spinner';
import { formatNumber } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';

interface LessonSummaryProps {
  lesson: Lesson;
  total: number;
  solvedCount: number;
  exitTo: string;
  onRestart: () => void;
}

export function LessonSummary({ lesson, total, solvedCount, exitTo, onRestart }: LessonSummaryProps) {
  const progress = useLessonProgressMap();
  const record = progress.data?.get(lesson.id);
  const isCompleted = record?.status === 'COMPLETED';
  const isSettling = progress.isFetching;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const Icon = isCompleted ? Trophy : CircleCheck;

  return (
    <section className="mx-auto max-w-sm animate-fade-in space-y-6 py-8 text-center">
      {isCompleted && !isSettling && !prefersReducedMotion && (
        <Confetti recycle={false} numberOfPieces={250} />
      )}

      <Icon className="mx-auto size-14 text-student" aria-hidden />
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">{isCompleted ? 'Lesson complete!' : 'Practice finished'}</h1>
        <p className="text-sm text-muted-foreground">
          You solved {solvedCount} of {total} exercises in this run.
          {!isCompleted && !isSettling && ' Solve every exercise correctly to complete the lesson.'}
        </p>
      </div>

      <Card>
        <CardContent>
          {isSettling ? (
            <div className="flex justify-center py-2">
              <Spinner label="Updating your progress" />
            </div>
          ) : (
            <dl className="grid grid-cols-2 gap-2">
              <div>
                <dd className="font-display text-2xl font-semibold">
                  {record ? `${Math.round(record.completionPct)}%` : '0%'}
                </dd>
                <dt className="text-xs text-muted-foreground">Lesson progress</dt>
              </div>
              <div>
                <dd className="font-display text-2xl font-semibold text-primary">
                  {formatNumber(record?.xpAwarded ?? 0)}
                </dd>
                <dt className="text-xs text-muted-foreground">XP earned</dt>
              </div>
            </dl>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-col gap-2">
        <Button onClick={onRestart}>Practice again</Button>
        <Button asChild variant="outline">
          <Link to={exitTo}>Back to unit</Link>
        </Button>
      </div>
    </section>
  );
}