import { Link } from 'react-router';
import type { CourseUnit } from '@/features/content';
import { useUnitProgress, type UnitProgress } from '@/features/progress';
import { Meter } from '@/shared/components/Meter';
import { pluralize } from '@/shared/lib/format';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { lessonPaths } from '../model/paths';
import { HskBadge } from './HskBadge';

function ProgressSummary({ title, progress }: { title: string; progress: UnitProgress }) {
  if (progress.totalLessons === 0) {
    return <p className="text-xs text-muted-foreground">No lessons yet</p>;
  }
  return (
    <div className="space-y-1.5">
      <Meter
        value={progress.completedLessons}
        max={progress.totalLessons}
        label={`Completed lessons in ${title}`}
      />
      <p className="text-xs text-muted-foreground">
        {progress.completedLessons} / {pluralize(progress.totalLessons, 'lesson')} completed
      </p>
    </div>
  );
}

export function UnitCard({ unit }: { unit: CourseUnit }) {
  // One request per card: each card loads and fails independently of the others.
  const progress = useUnitProgress(unit.id);

  return (
    <Card className="relative transition-shadow hover:shadow-card-hover">
      <CardHeader>
        <CardTitle className="font-display">
          {/* The link stretches over the whole card. */}
          <Link
            to={lessonPaths.unit(unit.id)}
            className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
          >
            {unit.title}
          </Link>
        </CardTitle>
        {unit.description && <CardDescription className="line-clamp-2">{unit.description}</CardDescription>}
        <CardAction>
          <HskBadge level={unit.hskLevel} />
        </CardAction>
      </CardHeader>

      <CardContent>
        {progress.data ? (
          <ProgressSummary title={unit.title} progress={progress.data} />
        ) : progress.isError ? (
          <p className="text-xs text-muted-foreground">Progress unavailable</p>
        ) : (
          <div className="h-2 animate-pulse rounded-full bg-muted" aria-hidden />
        )}
      </CardContent>
    </Card>
  );
}