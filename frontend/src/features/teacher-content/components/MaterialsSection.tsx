// src/features/teacher-content/components/MaterialsSection.tsx
import { Paperclip, Plus } from 'lucide-react';
import type { LessonMaterial } from '@/features/content';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { SectionSpinner } from '@/shared/components/Spinner';
import { useDialogTarget } from '@/shared/hooks/useDialogTarget';
import { Button } from '@/shared/ui/button';
import { useTeacherMaterials } from '../api/queries';
import { DeleteMaterialDialog } from './DeleteMaterialDialog';
import { MaterialFormDialog } from './MaterialFormDialog';
import { MaterialRow } from './MaterialRow';

/** The materials of a lesson with everything needed to manage them. Loads and fails independently of the exercises. */
export function MaterialsSection({ lessonId }: { lessonId: number }) {
  const materials = useTeacherMaterials(lessonId);
  const formDialog = useDialogTarget<null>();
  const deleteDialog = useDialogTarget<LessonMaterial>();

  const addButton = (
    <Button onClick={() => formDialog.openFor(null)}>
      <Plus />
      Add material
    </Button>
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Materials</h2>
        {materials.data && materials.data.length > 0 && addButton}
      </div>

      {materials.isPending ? (
        <SectionSpinner />
      ) : materials.isError ? (
        <ErrorState message={materials.error.message} onRetry={() => void materials.refetch()} />
      ) : materials.data.length === 0 ? (
        <EmptyState
          icon={Paperclip}
          title="No materials yet"
          description="Attach PDFs, images, audio, video or a link to help students with this lesson."
          action={addButton}
        />
      ) : (
        <ul className="space-y-3">
          {materials.data.map((material) => (
            <li key={material.id}>
              <MaterialRow material={material} onDelete={() => deleteDialog.openFor(material)} />
            </li>
          ))}
        </ul>
      )}

      <MaterialFormDialog open={formDialog.isOpen} onOpenChange={formDialog.onOpenChange} lessonId={lessonId} />

      <DeleteMaterialDialog
        open={deleteDialog.isOpen}
        onOpenChange={deleteDialog.onOpenChange}
        material={deleteDialog.target}
      />
    </div>
  );
}