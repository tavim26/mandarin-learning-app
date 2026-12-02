// src/features/teacher-content/components/DeleteLessonDialog.tsx
import type { LessonSummary } from '@/features/content';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { useDeleteLesson } from '../api/mutations';

interface DeleteLessonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lesson: LessonSummary | null;
  onDeleted?: () => void;
}

export function DeleteLessonDialog({ open, onOpenChange, lesson, onDeleted }: DeleteLessonDialogProps) {
  const deleteLesson = useDeleteLesson();

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      deleteLesson.reset();
    }
  };

  const confirm = () => {
    if (!lesson) {
      return;
    }
    deleteLesson.mutate(
      { lessonId: lesson.id, unitId: lesson.unitId },
      {
        onSuccess: () => {
          onOpenChange(false);
          onDeleted?.();
        },
      },
    );
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Delete this lesson?"
      description={`"${lesson?.title ?? 'This lesson'}" will be permanently deleted together with its exercises and uploaded files. This cannot be undone.`}
      confirmLabel="Delete lesson"
      isPending={deleteLesson.isPending}
      error={deleteLesson.isError ? deleteLesson.error.message : undefined}
      onConfirm={confirm}
    />
  );
}