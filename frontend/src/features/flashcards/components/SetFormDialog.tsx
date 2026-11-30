import { useId } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { FormField } from '@/shared/components/FormField';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { Textarea } from '@/shared/ui/textarea';
import { useCreateSet, useUpdateSet } from '../api/mutations';
import { setSchema, toSetPayload, type SetFormValues } from '../model/schemas';
import type { FlashcardSet } from '../model/types';

interface SetFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The set to edit, or null to create a new one. */
  set: FlashcardSet | null;
}

export function SetFormDialog({ open, onOpenChange, set }: SetFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {/* Mounted only while open, so the form starts from fresh defaults every time. */}
        <SetForm set={set} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function SetForm({ set, onDone }: { set: FlashcardSet | null; onDone: () => void }) {
  const formId = useId();
  const createSet = useCreateSet();
  const updateSet = useUpdateSet();
  const mutation = set ? updateSet : createSet;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SetFormValues>({
    resolver: zodResolver(setSchema),
    defaultValues: { title: set?.title ?? '', description: set?.description ?? '' },
  });

  const onSubmit = (values: SetFormValues) => {
    const payload = toSetPayload(values);
    if (set) {
      updateSet.mutate({ setId: set.id, payload }, { onSuccess: onDone });
    } else {
      createSet.mutate(payload, { onSuccess: onDone });
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{set ? 'Edit set' : 'New flashcard set'}</DialogTitle>
        <DialogDescription>
          {set ? 'Change the title or description of this set.' : 'A set groups the cards you want to study together.'}
        </DialogDescription>
      </DialogHeader>

      {mutation.isError && <ErrorAlert message={mutation.error.message} />}

      <form id={formId} noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField id="set-title" label="Title" error={errors.title?.message}>
          <Input
            id="set-title"
            autoComplete="off"
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? 'set-title-error' : undefined}
            {...register('title')}
          />
        </FormField>
        <FormField id="set-description" label="Description (optional)" error={errors.description?.message}>
          <Textarea
            id="set-description"
            rows={3}
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={errors.description ? 'set-description-error' : undefined}
            {...register('description')}
          />
        </FormField>
      </form>

      <DialogFooter>
        <Button type="button" variant="outline" disabled={mutation.isPending} onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" form={formId} disabled={mutation.isPending}>
          {mutation.isPending && <Spinner className="size-4 text-primary-foreground" label="Saving" />}
          {set ? 'Save changes' : 'Create set'}
        </Button>
      </DialogFooter>
    </>
  );
}