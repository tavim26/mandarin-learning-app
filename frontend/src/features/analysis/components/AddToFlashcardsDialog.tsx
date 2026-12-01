import { useState } from 'react';
import { Link } from 'react-router';
import { flashcardPaths, useCreateCard, useFlashcardSets } from '@/features/flashcards';
import { toLoadable } from '@/shared/api/loadable';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { LoadableContent } from '@/shared/components/LoadableContent';
import { Spinner } from '@/shared/components/Spinner';
import { pluralize } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { flashcardBack } from '../model/tokens';
import type { AnalysisToken } from '../model/types';

interface AddToFlashcardsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  token: AnalysisToken | null;
  onAdded: (token: AnalysisToken) => void;
}

export function AddToFlashcardsDialog({ open, onOpenChange, token, onAdded }: AddToFlashcardsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {/* Mounted only for a word, so the form starts from fresh state every time. */}
        {token && <AddForm token={token} onCancel={() => onOpenChange(false)} onAdded={onAdded} />}
      </DialogContent>
    </Dialog>
  );
}

interface AddFormProps {
  token: AnalysisToken;
  onCancel: () => void;
  onAdded: (token: AnalysisToken) => void;
}

function AddForm({ token, onCancel, onAdded }: AddFormProps) {
  const sets = useFlashcardSets();
  const createCard = useCreateCard();
  const [chosenSetId, setChosenSetId] = useState<string | null>(null);

  const firstSet = sets.data?.at(0);
  const setId = Number(chosenSetId ?? firstSet?.id);
  const back = flashcardBack(token);

  const submit = () => {
    if (!Number.isInteger(setId) || setId <= 0 || createCard.isPending) {
      return;
    }
    createCard.mutate({ setId, frontText: token.hanzi, backText: back }, { onSuccess: () => onAdded(token) });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Add to flashcards</DialogTitle>
        <DialogDescription>Save this word as a new card in one of your sets.</DialogDescription>
      </DialogHeader>

      <dl className="space-y-2 rounded-lg border border-border bg-muted/30 p-3 text-sm">
        <div>
          <dt className="text-xs text-muted-foreground">Front</dt>
          <dd lang="zh-Hans" className="text-lg font-medium">
            {token.hanzi}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Back</dt>
          <dd>{back}</dd>
        </div>
      </dl>

      <LoadableContent state={toLoadable(sets)} compact>
        {(items) =>
          items.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              You have no flashcard set yet.{' '}
              <Link to={flashcardPaths.list} className="font-medium text-primary underline-offset-4 hover:underline">
                Create one
              </Link>{' '}
              first.
            </p>
          ) : (
            <Select value={String(setId)} onValueChange={setChosenSetId} disabled={createCard.isPending}>
              <SelectTrigger aria-label="Flashcard set" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {items.map((set) => (
                  <SelectItem key={set.id} value={String(set.id)}>
                    {set.title} · {pluralize(set.cardCount, 'card')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )
        }
      </LoadableContent>

      {createCard.isError && <ErrorAlert message={createCard.error.message} />}

      <DialogFooter>
        <Button variant="outline" disabled={createCard.isPending} onClick={onCancel}>
          Cancel
        </Button>
        <Button disabled={!sets.data?.length || createCard.isPending} onClick={submit}>
          {createCard.isPending && <Spinner className="size-4 text-primary-foreground" label="Adding card" />}
          Add card
        </Button>
      </DialogFooter>
    </>
  );
}