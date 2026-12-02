// src/features/teacher-content/routes/TeacherUnitPage.tsx
import { FilePlus2, Pencil, Plus, Trash2 } from 'lucide-react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { useSession } from '@/features/auth';
import type { LessonSummary } from '@/features/content';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { HskBadge } from '@/shared/components/HskBadge';
import { PageHeader } from '@/shared/components/PageHeader';
import { SectionSpinner } from '@/shared/components/Spinner';
import { useDialogTarget } from '@/shared/hooks/useDialogTarget';
import { pluralize } from '@/shared/lib/format';
import { parseIdParam } from '@/shared/lib/params';
import { Button } from '@/shared/ui/button';
import { useTeacherUnit, useUnitLessons } from '../api/queries';
import { DeleteLessonDialog } from '../components/DeleteLessonDialog';
import { DeleteUnitDialog } from '../components/DeleteUnitDialog';
import { LessonFormDialog } from '../components/LessonFormDialog';
import { TeacherLessonRow } from '../components/TeacherLessonRow';
import { UnitFormDialog } from '../components/UnitFormDialog';
import { nextOrderIndex } from '../model/ordering';
import { teacherPaths } from '../model/paths';

export function TeacherUnitPage() {
  const unitId = parseIdParam(useParams().unitId);
  if (unitId === null) {
    return <Navigate to={teacherPaths.dashboard} replace />;
  }
  return <UnitDetail unitId={unitId} />;
}

function UnitDetail({ unitId }: { unitId: number }) {
  const navigate = useNavigate();
  const userId = useSession()?.userId;
  const unit = useTeacherUnit(unitId);
  const lessons = useUnitLessons(unitId);

  const editUnitDialog = useDialogTarget<null>();
  const deleteUnitDialog = useDialogTarget<null>();
  const lessonFormDialog = useDialogTarget<LessonSummary>();
  const deleteLessonDialog = useDialogTarget<LessonSummary>();

  const back = { to: teacherPaths.dashboard, label: 'My content' };

  if (unit.isPending) {
    return <SectionSpinner />;
  }
  if (unit.isError) {
    return <ErrorState message={unit.error.message} onRetry={() => void unit.refetch()} back={back} />;
  }

  const currentUnit = unit.data;

  if (currentUnit.createdByTeacherId !== userId) {
    return (
      <ErrorState
        title="Unit not found"
        message="This unit does not exist or belongs to another teacher."
        back={back}
      />
    );
  }

  const addLessonButton = (
    <Button onClick={() => lessonFormDialog.openFor(null)}>
      <Plus />
      Add lesson
    </Button>
  );

  return (
    <section className="animate-fade-in space-y-6">
      <PageHeader
        back={back}
        title={currentUnit.title}
        description={currentUnit.description ?? undefined}
        actions={
          <>
            <Button variant="outline" size="icon" aria-label="Edit unit" onClick={() => editUnitDialog.openFor(null)}>
              <Pencil />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Delete unit"
              onClick={() => deleteUnitDialog.openFor(null)}
            >
              <Trash2 />
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <HskBadge level={currentUnit.hskLevel} />
        <span>Position {currentUnit.orderIndex ?? '-'}</span>
        {lessons.data && <span>· {pluralize(lessons.data.length, 'lesson')}</span>}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Lessons</h2>
          {lessons.data && lessons.data.length > 0 && addLessonButton}
        </div>

        {lessons.isPending ? (
          <SectionSpinner />
        ) : lessons.isError ? (
          <ErrorState message={lessons.error.message} onRetry={() => void lessons.refetch()} />
        ) : lessons.data.length === 0 ? (
          <EmptyState
            icon={FilePlus2}
            title="This unit has no lessons"
            description="Add the first lesson, then fill it with exercises and materials."
            action={addLessonButton}
          />
        ) : (
          <ul className="space-y-3">
            {lessons.data.map((lesson) => (
              <li key={lesson.id}>
                <TeacherLessonRow
                  lesson={lesson}
                  onEdit={() => lessonFormDialog.openFor(lesson)}
                  onDelete={() => deleteLessonDialog.openFor(lesson)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      <UnitFormDialog
        open={editUnitDialog.isOpen}
        onOpenChange={editUnitDialog.onOpenChange}
        unit={currentUnit}
        nextOrderIndex={currentUnit.orderIndex ?? 0}
      />

      <DeleteUnitDialog
        open={deleteUnitDialog.isOpen}
        onOpenChange={deleteUnitDialog.onOpenChange}
        unit={currentUnit}
        onDeleted={() => void navigate(teacherPaths.dashboard, { replace: true })}
      />

      <LessonFormDialog
        open={lessonFormDialog.isOpen}
        onOpenChange={lessonFormDialog.onOpenChange}
        unitId={unitId}
        lesson={lessonFormDialog.target}
        nextOrderIndex={nextOrderIndex(lessons.data ?? [])}
      />

      <DeleteLessonDialog
        open={deleteLessonDialog.isOpen}
        onOpenChange={deleteLessonDialog.onOpenChange}
        lesson={deleteLessonDialog.target}
      />
    </section>
  );
}