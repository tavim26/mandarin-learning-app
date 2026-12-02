// src/features/teacher-content/components/DeleteExerciseDialog.tsx
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { useDeleteExercise } from '../api/mutations';
import type { AuthoredExercise } from '../model/types';

interface DeleteExerciseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exercise: AuthoredExercise | null;
}

const PROMPT_PREVIEW_LENGTH = 80;

function preview(prompt: string): string {
  return prompt.length > PROMPT_PREVIEW_LENGTH ? `${prompt.slice(0, PROMPT_PREVIEW_LENGTH)}…` : prompt;
}

export function DeleteExerciseDialog({ open, onOpenChange, exercise }: DeleteExerciseDialogProps) {
  const deleteExercise = useDeleteExercise();

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      deleteExercise.reset();
    }
  };

  const confirm = () => {
    if (!exercise) {
      return;
    }
    deleteExercise.mutate(
      { exerciseId: exercise.id, lessonId: exercise.lessonId },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Delete this exercise?"
      description={`"${exercise ? preview(exercise.prompt) : 'This exercise'}" will be permanently deleted. This cannot be undone.`}
      confirmLabel="Delete exercise"
      isPending={deleteExercise.isPending}
      error={deleteExercise.isError ? deleteExercise.error.message : undefined}
      onConfirm={confirm}
    />
  );
}