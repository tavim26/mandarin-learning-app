import { Link } from 'react-router';
import { useLessonSummary } from '@/features/content';
import { lessonPaths } from '@/features/lessons';
import { useInProgressLessons, type LessonProgress } from '@/features/progress';
import { toLoadable } from '@/shared/api/loadable';
import { LoadableContent } from '@/shared/components/LoadableContent';
import { Meter } from '@/shared/components/Meter';
import { Button } from '@/shared/ui/button';
import { mostRecentLessons } from '../model/continueLearning';
import { DashboardCard } from './DashboardCard';

function ContinueLessonRow({ progress }: { progress: LessonProgress }) {
  const lesson = useLessonSummary(progress.lessonId);
  const percent = Math.round(progress.completionPct);

  return (
    <li className="flex items-center gap-3 py-3">
      <div className="min-w-0 flex-1 space-y-1.5">
        {lesson.data ? (
          <p className="truncate text-sm font-medium">{lesson.data.title}</p>
        ) : lesson.isError ? (
          <p className="text-sm text-muted-foreground">Lesson unavailable</p>
        ) : (
          <div className="h-4 w-40 animate-pulse rounded bg-muted" aria-hidden />
        )}
        <Meter value={percent} max={100} label="Lesson progress" />
      </div>
      <span className="w-10 shrink-0 text-right text-xs text-muted-foreground tabular-nums">{percent}%</span>
      {lesson.data && (
        <Button asChild size="sm">
          <Link to={lessonPaths.lesson(progress.lessonId)}>Continue</Link>
        </Button>
      )}
    </li>
  );
}

export function ContinueLearningCard() {
  const inProgress = toLoadable(useInProgressLessons());

  return (
    <DashboardCard title="Continue learning" action={{ to: lessonPaths.list, label: 'All lessons' }}>
      <LoadableContent state={inProgress} compact>
        {(records) =>
          records.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <p className="text-sm text-muted-foreground">You have no lesson in progress.</p>
              <Button asChild size="sm">
                <Link to={lessonPaths.list}>Start a lesson</Link>
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {mostRecentLessons(records).map((record) => (
                <ContinueLessonRow key={record.id} progress={record} />
              ))}
            </ul>
          )
        }
      </LoadableContent>
    </DashboardCard>
  );
}