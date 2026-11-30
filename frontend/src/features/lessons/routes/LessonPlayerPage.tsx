import { useState } from 'react';
import { BookOpen, Play } from 'lucide-react';
import { Navigate, useParams } from 'react-router';
import { useLesson, useLessonMaterials } from '@/features/content';
import { toLoadable } from '@/shared/api/loadable';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { LoadableContent } from '@/shared/components/LoadableContent';
import { PageHeader } from '@/shared/components/PageHeader';
import { SectionSpinner } from '@/shared/components/Spinner';
import { pluralize } from '@/shared/lib/format';
import { parseIdParam } from '@/shared/lib/params';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { LessonPlayer } from '../components/LessonPlayer';
import { MaterialList } from '../components/MaterialList';
import { lessonPaths } from '../model/paths';

export function LessonPlayerPage() {
  const lessonId = parseIdParam(useParams().lessonId);
  if (lessonId === null) {
    return <Navigate to={lessonPaths.list} replace />;
  }
  return <LessonScreen lessonId={lessonId} />;
}

function LessonScreen({ lessonId }: { lessonId: number }) {
  const lesson = useLesson(lessonId);
  const materials = useLessonMaterials(lessonId);
  const [isPracticing, setIsPracticing] = useState(false);
  const [runId, setRunId] = useState(0);

  if (lesson.isPending) {
    return <SectionSpinner />;
  }
  if (lesson.isError) {
    return (
      <ErrorState
        message={lesson.error.message}
        onRetry={() => void lesson.refetch()}
        back={{ to: lessonPaths.list, label: 'All lessons' }}
      />
    );
  }

  const { title, description, unitId, xpReward, exercises } = lesson.data;
  const unitPath = lessonPaths.unit(unitId);

  if (isPracticing) {
    return (
      <LessonPlayer
        key={runId}
        lesson={lesson.data}
        exitTo={unitPath}
        onRestart={() => setRunId((id) => id + 1)}
      />
    );
  }

  return (
    <section className="animate-fade-in space-y-6">
      <PageHeader
        title={title}
        description={description ?? undefined}
        back={{ to: unitPath, label: 'Back to unit' }}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{pluralize(exercises.length, 'exercise')}</Badge>
        {xpReward ? <Badge variant="secondary">+{xpReward} XP</Badge> : null}
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-lg font-semibold">Study materials</h2>
        <LoadableContent state={toLoadable(materials)} compact>
          {(items) =>
            items.length === 0 ? (
              <p className="text-sm text-muted-foreground">This lesson has no materials.</p>
            ) : (
              <MaterialList materials={items} />
            )
          }
        </LoadableContent>
      </div>

      {exercises.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No exercises yet"
          description="This lesson has no exercises so far. Check back soon."
        />
      ) : (
        <Button onClick={() => setIsPracticing(true)}>
          <Play aria-hidden />
          Start practice
        </Button>
      )}
    </section>
  );
}