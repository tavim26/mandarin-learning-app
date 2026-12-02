// src/features/teacher-content/routes/TeacherLessonPage.tsx
import { ListPlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { useSession } from '@/features/auth';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { PageHeader } from '@/shared/components/PageHeader';
import { SectionSpinner } from '@/shared/components/Spinner';
import { useDialogTarget } from '@/shared/hooks/useDialogTarget';
import { pluralize } from '@/shared/lib/format';
import { parseIdParam } from '@/shared/lib/params';
import { Button } from '@/shared/ui/button';
import { useTeacherLesson, useTeacherUnit } from '../api/queries';
import { DeleteExerciseDialog } from '../components/DeleteExerciseDialog';
import { DeleteLessonDialog } from '../components/DeleteLessonDialog';
import { ExerciseCard } from '../components/ExerciseCard';
import { ExerciseFormDialog } from '../components/ExerciseFormDialog';
import { LessonFormDialog } from '../components/LessonFormDialog';
import { teacherPaths } from '../model/paths';
import type { AuthoredExercise, TeacherLesson } from '../model/types';
import { MaterialsSection } from '../components/MaterialsSection';

export function TeacherLessonPage() {
  const lessonId = parseIdParam(useParams().lessonId);
  if (lessonId === null) {
    return <Navigate to={teacherPaths.dashboard} replace />;
  }
  return <LessonLoader lessonId={lessonId} />;
}

function LessonLoader({ lessonId }: { lessonId: number }) {
  const lesson = useTeacherLesson(lessonId);

  if (lesson.isPending) {
    return <SectionSpinner />;
  }
  if (lesson.isError) {
    return (
      <ErrorState
        message={lesson.error.message}
        onRetry={() => void lesson.refetch()}
        back={{ to: teacherPaths.dashboard, label: 'My content' }}
      />
    );
  }
  return <LessonEditor lesson={lesson.data} />;
}

function LessonEditor({ lesson }: { lesson: TeacherLesson }) {
  const navigate = useNavigate();
  const userId = useSession()?.userId;
  const unit = useTeacherUnit(lesson.unitId);

  const editLessonDialog = useDialogTarget<null>();
  const deleteLessonDialog = useDialogTarget<null>();
  const exerciseFormDialog = useDialogTarget<AuthoredExercise>();
  const deleteExerciseDialog = useDialogTarget<AuthoredExercise>();

  const dashboardBack = { to: teacherPaths.dashboard, label: 'My content' };

  if (unit.isPending) {
    return <SectionSpinner />;
  }
  if (unit.isError) {
    return <ErrorState message={unit.error.message} onRetry={() => void unit.refetch()} back={dashboardBack} />;
  }

  if (unit.data.createdByTeacherId !== userId) {
    return (
      <ErrorState
        title="Lesson not found"
        message="This lesson does not exist or belongs to another teacher."
        back={dashboardBack}
      />
    );
  }

  const unitPath = teacherPaths.unit(lesson.unitId);
  const addExerciseButton = (
    <Button onClick={() => exerciseFormDialog.openFor(null)}>
      <Plus />
      Add exercise
    </Button>
  );

  return (
    <section className="animate-fade-in space-y-6">
      <PageHeader
        back={{ to: unitPath, label: unit.data.title }}
        title={lesson.title}
        description={lesson.description ?? undefined}
        actions={
          <>
            <Button
              variant="outline"
              size="icon"
              aria-label="Edit lesson"
              onClick={() => editLessonDialog.openFor(null)}
            >
              <Pencil />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Delete lesson"
              onClick={() => deleteLessonDialog.openFor(null)}
            >
              <Trash2 />
            </Button>
          </>
        }
      />

      <p className="text-sm text-muted-foreground">
        +{lesson.xpReward ?? 0} XP · Position {lesson.orderIndex ?? '-'} · {pluralize(lesson.exercises.length, 'exercise')}
      </p>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Exercises</h2>
          {lesson.exercises.length > 0 && addExerciseButton}
        </div>

        {lesson.exercises.length === 0 ? (
          <EmptyState
            icon={ListPlus}
            title="This lesson has no exercises"
            description="Students can open the lesson, but there is nothing to solve until you add an exercise."
            action={addExerciseButton}
          />
        ) : (
          <ul className="space-y-3">
            {lesson.exercises.map((exercise, index) => (
              <li key={exercise.id}>
                <ExerciseCard
                  exercise={exercise}
                  position={index + 1}
                  onEdit={() => exerciseFormDialog.openFor(exercise)}
                  onDelete={() => deleteExerciseDialog.openFor(exercise)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      <MaterialsSection lessonId={lesson.id} />

      <LessonFormDialog
        open={editLessonDialog.isOpen}
        onOpenChange={editLessonDialog.onOpenChange}
        unitId={lesson.unitId}
        lesson={lesson}
        nextOrderIndex={lesson.orderIndex ?? 0}
      />

      <DeleteLessonDialog
        open={deleteLessonDialog.isOpen}
        onOpenChange={deleteLessonDialog.onOpenChange}
        lesson={lesson}
        onDeleted={() => void navigate(unitPath, { replace: true })}
      />

      <ExerciseFormDialog
        open={exerciseFormDialog.isOpen}
        onOpenChange={exerciseFormDialog.onOpenChange}
        lessonId={lesson.id}
        exercise={exerciseFormDialog.target}
      />

      <DeleteExerciseDialog
        open={deleteExerciseDialog.isOpen}
        onOpenChange={deleteExerciseDialog.onOpenChange}
        exercise={deleteExerciseDialog.target}
      />
    </section>
  );
}