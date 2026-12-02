import { Layers, Plus } from 'lucide-react';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { PageHeader } from '@/shared/components/PageHeader';
import { SectionSpinner } from '@/shared/components/Spinner';
import { useDialogTarget } from '@/shared/hooks/useDialogTarget';
import { pluralize } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { useDeleteSet } from '../api/mutations';
import { useFlashcardSets, useTotalDue } from '../api/queries';
import { SetCard } from '../components/SetCard';
import { SetFormDialog } from '../components/SetFormDialog';
import type { FlashcardSet } from '../model/types';


export function FlashcardsPage() {
  const sets = useFlashcardSets();
  const totalDue = useTotalDue();
  const deleteSet = useDeleteSet();
  const formDialog = useDialogTarget<FlashcardSet>();
  const deleteDialog = useDialogTarget<FlashcardSet>();

  // Sets with nothing due are absent from the response, so "absent" means 0 once the request succeeded.
  const dueBySet = new Map(totalDue.data?.bySet.map((entry) => [entry.setId, entry.dueCount] as const));

  const confirmDelete = () => {
    const target = deleteDialog.target;
    if (target) {
      deleteSet.mutate(target.id, { onSuccess: () => deleteDialog.onOpenChange(false) });
    }
  };

  const handleDeleteOpenChange = (open: boolean) => {
    deleteDialog.onOpenChange(open);
    if (!open) {
      deleteSet.reset();
    }
  };

  const newSetButton = (
    <Button onClick={() => formDialog.openFor(null)}>
      <Plus />
      New set
    </Button>
  );

  return (
    <section className="animate-fade-in space-y-6">
      <PageHeader
        title="Flashcards"
        description="Review your vocabulary with spaced repetition."
        actions={newSetButton}
      />

      {totalDue.data && totalDue.data.totalDue > 0 && (
        <p role="status" className="rounded-lg border border-sm2-due/30 bg-sm2-due/5 px-4 py-3 text-sm text-sm2-due">
          <strong>{pluralize(totalDue.data.totalDue, 'card')}</strong> due across{' '}
          {pluralize(totalDue.data.bySet.length, 'set')}.
        </p>
      )}

      {sets.isPending ? (
        <SectionSpinner />
      ) : sets.isError ? (
        <ErrorState message={sets.error.message} onRetry={() => void sets.refetch()} />
      ) : sets.data.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No flashcard sets yet"
          description="Create your first set, then add the words you want to remember."
          action={newSetButton}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sets.data.map((set) => (
            <SetCard
              key={set.id}
              set={set}
              dueCount={totalDue.isSuccess ? (dueBySet.get(set.id) ?? 0) : undefined}
              onEdit={() => formDialog.openFor(set)}
              onDelete={() => deleteDialog.openFor(set)}
            />
          ))}
        </div>
      )}

      <SetFormDialog open={formDialog.isOpen} onOpenChange={formDialog.onOpenChange} set={formDialog.target} />

      <ConfirmDialog
        open={deleteDialog.isOpen}
        onOpenChange={handleDeleteOpenChange}
        title="Delete this set?"
        description={`"${deleteDialog.target?.title ?? ''}", all its cards and your review history will be permanently deleted.`}
        confirmLabel="Delete set"
        isPending={deleteSet.isPending}
        error={deleteSet.isError ? deleteSet.error.message : undefined}
        onConfirm={confirmDelete}
      />
    </section>
  );
}