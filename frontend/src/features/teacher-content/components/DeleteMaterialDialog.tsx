// src/features/teacher-content/components/DeleteMaterialDialog.tsx
import type { LessonMaterial } from '@/features/content';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { useDeleteMaterial } from '../api/mutations';

interface DeleteMaterialDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  material: LessonMaterial | null;
}

export function DeleteMaterialDialog({ open, onOpenChange, material }: DeleteMaterialDialogProps) {
  const deleteMaterial = useDeleteMaterial();

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      deleteMaterial.reset();
    }
  };

  const confirm = () => {
    if (!material) {
      return;
    }
    deleteMaterial.mutate(
      { materialId: material.id, lessonId: material.lessonId },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  const isLink = material?.type === 'link';

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Delete this material?"
      description={
        isLink
          ? `The link "${material?.title}" will be removed from the lesson.`
          : `"${material?.title ?? 'This material'}" will be removed from the lesson and its file will be deleted. This cannot be undone.`
      }
      confirmLabel="Delete material"
      isPending={deleteMaterial.isPending}
      error={deleteMaterial.isError ? deleteMaterial.error.message : undefined}
      onConfirm={confirm}
    />
  );
}