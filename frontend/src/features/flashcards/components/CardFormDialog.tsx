import { useId, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { FormField } from '@/shared/components/FormField';
import { Spinner } from '@/shared/components/Spinner';
import { pluralize } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Textarea } from '@/shared/ui/textarea';
import { useCreateCard, useUpdateCard } from '../api/mutations';
import { cardSchema, type CardFormValues } from '../model/schemas';
import type { Flashcard } from '../model/types';

interface CardFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  setId: number;
  /** The card to edit, or null to add a new one. */
  card: Flashcard | null;
}

export function CardFormDialog({ open, onOpenChange, setId, card }: CardFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <CardForm setId={setId} card={card} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function CardForm({ setId, card, onDone }: { setId: number; card: Flashcard | null; onDone: () => void }) {
  const formId = useId();
  const createCard = useCreateCard();
  const updateCard = useUpdateCard();
  const mutation = card ? updateCard : createCard;
  const [addedCount, setAddedCount] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors },
  } = useForm<CardFormValues>({
    resolver: zodResolver(cardSchema),
    defaultValues: { frontText: card?.frontText ?? '', backText: card?.backText ?? '' },
  });

  const onSubmit = (values: CardFormValues) => {
    if (card) {
      updateCard.mutate({ setId, flashcardId: card.id, payload: values }, { onSuccess: onDone });
      return;
    }
    createCard.mutate(
      { setId, ...values },
      {
        onSuccess: () => {
          setAddedCount((count) => count + 1);
          reset();
          setFocus('frontText');
        },
      },
    );
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{card ? 'Edit card' : 'Add cards'}</DialogTitle>
        <DialogDescription>
          Front is what you are asked, back is the answer, for example a Chinese word and its meaning.
        </DialogDescription>
      </DialogHeader>

      {mutation.isError && <ErrorAlert message={mutation.error.message} />}
      {addedCount > 0 && !createCard.isError && !card && (
        <p role="status" className="text-sm text-student">
          Added {pluralize(addedCount, 'card')}.
        </p>
      )}

      <form id={formId} noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField id="card-front" label="Front" error={errors.frontText?.message}>
          <Textarea
            id="card-front"
            rows={2}
            autoFocus
            aria-invalid={errors.frontText ? true : undefined}
            aria-describedby={errors.frontText ? 'card-front-error' : undefined}
            {...register('frontText')}
          />
        </FormField>
        <FormField id="card-back" label="Back" error={errors.backText?.message}>
          <Textarea
            id="card-back"
            rows={2}
            aria-invalid={errors.backText ? true : undefined}
            aria-describedby={errors.backText ? 'card-back-error' : undefined}
            {...register('backText')}
          />
        </FormField>
      </form>

      <DialogFooter>
        <Button type="button" variant="outline" disabled={mutation.isPending} onClick={onDone}>
          {card || addedCount === 0 ? 'Cancel' : 'Done'}
        </Button>
        <Button type="submit" form={formId} disabled={mutation.isPending}>
          {mutation.isPending && <Spinner className="size-4 text-primary-foreground" label="Saving" />}
          {card ? 'Save changes' : 'Add card'}
        </Button>
      </DialogFooter>
    </>
  );
}