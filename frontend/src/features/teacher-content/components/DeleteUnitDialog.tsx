// src/features/teacher-content/components/DeleteUnitDialog.tsx
import type { CourseUnit } from '@/features/content';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { useDeleteUnit } from '../api/mutations';

interface DeleteUnitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  unit: CourseUnit | null;
  onDeleted?: () => void;
}

export function DeleteUnitDialog({ open, onOpenChange, unit, onDeleted }: DeleteUnitDialogProps) {
  const deleteUnit = useDeleteUnit();

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      deleteUnit.reset();
    }
  };

  const confirm = () => {
    if (!unit) {
      return;
    }
    deleteUnit.mutate(unit.id, {
      onSuccess: () => {
        onOpenChange(false);
        onDeleted?.();
      },
    });
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Delete this unit?"
      description={`"${unit?.title ?? 'This unit'}" will be permanently deleted together with all its lessons, exercises and uploaded files. This cannot be undone.`}
      confirmLabel="Delete unit"
      isPending={deleteUnit.isPending}
      error={deleteUnit.isError ? deleteUnit.error.message : undefined}
      onConfirm={confirm}
    />
  );
}