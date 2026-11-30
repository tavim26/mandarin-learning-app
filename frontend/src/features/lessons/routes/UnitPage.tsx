import { BookOpen } from 'lucide-react';
import { Navigate, useParams } from 'react-router';
import { useUnit } from '@/features/content';
import { useLessonProgressMap, useUnitProgress } from '@/features/progress';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Meter } from '@/shared/components/Meter';
import { PageHeader } from '@/shared/components/PageHeader';
import { SectionSpinner } from '@/shared/components/Spinner';
import { pluralize } from '@/shared/lib/format';
import { parseIdParam } from '@/shared/lib/params';
import { HskBadge } from '../components/HskBadge';
import { LessonRow } from '../components/LessonRow';
import { lessonPaths } from '../model/paths';

export function UnitPage() {
  const unitId = parseIdParam(useParams().unitId);
  if (unitId === null) {
    return <Navigate to={lessonPaths.list} replace />;
  }
  return <UnitDetail unitId={unitId} />;
}

function UnitDetail({ unitId }: { unitId: number }) {
  const unit = useUnit(unitId);
  const unitProgress = useUnitProgress(unitId);
  const lessonProgress = useLessonProgressMap();

  const back = { to: lessonPaths.list, label: 'All lessons' };

  if (unit.isPending) {
    return <SectionSpinner />;
  }
  if (unit.isError) {
    return <ErrorState message={unit.error.message} onRetry={() => void unit.refetch()} back={back} />;
  }

  const { title, description, hskLevel, lessons } = unit.data;
  const summary = unitProgress.data;

  return (
    <section className="animate-fade-in space-y-6">
      <PageHeader
        title={title}
        description={description ?? undefined}
        back={back}
        actions={<HskBadge level={hskLevel} />}
      />

      {summary && summary.totalLessons > 0 && (
        <div className="max-w-md space-y-1.5">
          <Meter value={summary.completedLessons} max={summary.totalLessons} label={`Completed lessons in ${title}`} />
          <p className="text-sm text-muted-foreground">
            {summary.completedLessons} of {pluralize(summary.totalLessons, 'lesson')} completed
          </p>
        </div>
      )}

      {lessons.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No lessons yet"
          description="This unit has no lessons so far. Check back soon."
        />
      ) : (
        <ol className="space-y-3">
          {lessons.map((lesson, index) => (
            <li key={lesson.id}>
              <LessonRow
                lesson={lesson}
                position={index + 1}
                progress={lessonProgress.isSuccess ? (lessonProgress.data.get(lesson.id) ?? null) : undefined}
              />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}