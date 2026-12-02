import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import type { LessonSummary } from '@/features/content';
import type { LessonProgress } from '@/features/progress';
import { Card, CardContent } from '@/shared/ui/card';
import { lessonPaths } from '../model/paths';
import { StatusBadge } from './StatusBadge';

interface LessonRowProps {
  lesson: LessonSummary;
  position: number;
  progress: LessonProgress | null | undefined;
}

export function LessonRow({ lesson, position, progress }: LessonRowProps) {
  const status = progress === undefined ? undefined : (progress?.status ?? 'NOT_STARTED');

  return (
    <Card className="relative transition-shadow hover:shadow-card-hover">
      <CardContent className="flex items-center gap-4">
        <span
          aria-hidden
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted font-display text-sm font-semibold"
        >
          {position}
        </span>

        <div className="min-w-0 flex-1 space-y-1">
          <h2 className="font-display font-semibold">
            <Link
              to={lessonPaths.lesson(lesson.id)}
              className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
            >
              {lesson.title}
            </Link>
          </h2>
          {lesson.description && <p className="line-clamp-2 text-sm text-muted-foreground">{lesson.description}</p>}
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {status && <StatusBadge status={status} />}
            {progress?.status === 'IN_PROGRESS' && <span>{Math.round(progress.completionPct)}% solved</span>}
            {lesson.xpReward ? <span>+{lesson.xpReward} XP</span> : null}
          </div>
        </div>

        <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
      </CardContent>
    </Card>
  );
}