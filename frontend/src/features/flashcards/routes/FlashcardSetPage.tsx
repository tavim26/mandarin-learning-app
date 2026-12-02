import { Layers, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { PageHeader } from '@/shared/components/PageHeader';
import { SectionSpinner } from '@/shared/components/Spinner';
import { useDialogTarget } from '@/shared/hooks/useDialogTarget';
import { parseIdParam } from '@/shared/lib/params';
import { Button } from '@/shared/ui/button';
import { useDeleteCard, useDeleteSet } from '../api/mutations';
import { useCards, useFlashcardSet, useSetStats } from '../api/queries';
import { CardFormDialog } from '../components/CardFormDialog';
import { CardRow } from '../components/CardRow';
import { SetFormDialog } from '../components/SetFormDialog';
import { SetStatsPanel } from '../components/SetStatsPanel';
import { flashcardPaths } from '../model/paths';
import type { Flashcard } from '../model/types';

export function FlashcardSetPage() {
  const setId = parseIdParam(useParams().setId);
  if (setId === null) {
    return <Navigate to={flashcardPaths.list} replace />;
  }
  return <SetDetail setId={setId} />;
}

function SetDetail({ setId }: { setId: number }) {
  const navigate = useNavigate();
  const set = useFlashcardSet(setId);
  const cards = useCards(setId);
  const stats = useSetStats(setId);
  const deleteSet = useDeleteSet();
  const deleteCard = useDeleteCard();

  const editSetDialog = useDialogTarget<null>();
  const deleteSetDialog = useDialogTarget<null>();
  const cardFormDialog = useDialogTarget<Flashcard>();
  const deleteCardDialog = useDialogTarget<Flashcard>();

  const back = { to: flashcardPaths.list, label: 'All flashcards' };

  if (set.isPending) {
    return <SectionSpinner />;
  }
  if (set.isError) {
    return <ErrorState message={set.error.message} onRetry={() => void set.refetch()} back={back} />;
  }

  const currentSet = set.data;
  const canStudy = currentSet.cardCount > 0 && stats.data?.dueToday !== 0;

  const confirmDeleteSet = () =>
    deleteSet.mutate(currentSet.id, { onSuccess: () => void navigate(flashcardPaths.list, { replace: true }) });

  const confirmDeleteCard = () => {
    const target = deleteCardDialog.target;
    if (target) {
      deleteCard.mutate(
        { setId, flashcardId: target.id },
        { onSuccess: () => deleteCardDialog.onOpenChange(false) },
      );
    }
  };

  const addCardButton = (
    <Button onClick={() => cardFormDialog.openFor(null)}>
      <Plus />
      Add cards
    </Button>
  );

  return (
    <section className="animate-fade-in space-y-6">
      <PageHeader
        back={back}
        title={currentSet.title}
        description={currentSet.description ?? undefined}
        actions={
          <>
            {canStudy ? (
              <Button asChild>
                <Link to={flashcardPaths.review(setId)}>
                  <Play aria-hidden />
                  Study
                </Link>
              </Button>
            ) : (
              <Button variant="secondary" disabled>
                {currentSet.cardCount === 0 ? 'No cards yet' : 'All caught up'}
              </Button>
            )}
            <Button variant="outline" size="icon" aria-label="Edit set" onClick={() => editSetDialog.openFor(null)}>
              <Pencil />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Delete set"
              onClick={() => deleteSetDialog.openFor(null)}
            >
              <Trash2 />
            </Button>
          </>
        }
      />

      {stats.data && <SetStatsPanel stats={stats.data} />}

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Cards</h2>
          {cards.data && cards.data.length > 0 && addCardButton}
        </div>

        {cards.isPending ? (
          <SectionSpinner />
        ) : cards.isError ? (
          <ErrorState message={cards.error.message} onRetry={() => void cards.refetch()} />
        ) : cards.data.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="This set has no cards"
            description="Add the first word to start studying."
            action={addCardButton}
          />
        ) : (
          <ul className="divide-y divide-border rounded-xl bg-card ring-1 ring-foreground/10">
            {cards.data.map((card) => (
              <CardRow
                key={card.id}
                card={card}
                onEdit={() => cardFormDialog.openFor(card)}
                onDelete={() => deleteCardDialog.openFor(card)}
              />
            ))}
          </ul>
        )}
      </div>

      <SetFormDialog open={editSetDialog.isOpen} onOpenChange={editSetDialog.onOpenChange} set={currentSet} />

      <CardFormDialog
        open={cardFormDialog.isOpen}
        onOpenChange={cardFormDialog.onOpenChange}
        setId={setId}
        card={cardFormDialog.target}
      />

      <ConfirmDialog
        open={deleteSetDialog.isOpen}
        onOpenChange={(open) => {
          deleteSetDialog.onOpenChange(open);
          if (!open) {
            deleteSet.reset();
          }
        }}
        title="Delete this set?"
        description="The set, all its cards and your review history will be permanently deleted."
        confirmLabel="Delete set"
        isPending={deleteSet.isPending}
        error={deleteSet.isError ? deleteSet.error.message : undefined}
        onConfirm={confirmDeleteSet}
      />

      <ConfirmDialog
        open={deleteCardDialog.isOpen}
        onOpenChange={(open) => {
          deleteCardDialog.onOpenChange(open);
          if (!open) {
            deleteCard.reset();
          }
        }}
        title="Delete this card?"
        description="The card and its review history will be permanently deleted."
        confirmLabel="Delete card"
        isPending={deleteCard.isPending}
        error={deleteCard.isError ? deleteCard.error.message : undefined}
        onConfirm={confirmDeleteCard}
      />
    </section>
  );
}