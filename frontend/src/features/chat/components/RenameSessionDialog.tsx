import { useId } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { FormField } from '@/shared/components/FormField';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { useRenameSession } from '../api/mutations';
import { renameSchema, type RenameValues } from '../model/schemas';
import type { ChatSession } from '../model/types';

interface RenameSessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: ChatSession | null;
}

export function RenameSessionDialog({ open, onOpenChange, session }: RenameSessionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {session && <RenameForm session={session} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function RenameForm({ session, onDone }: { session: ChatSession; onDone: () => void }) {
  const formId = useId();
  const renameSession = useRenameSession();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RenameValues>({
    resolver: zodResolver(renameSchema),
    defaultValues: { title: session.title ?? '' },
  });

  const onSubmit = (values: RenameValues) => {
    renameSession.mutate({ sessionId: session.id, title: values.title }, { onSuccess: onDone });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Rename conversation</DialogTitle>
        <DialogDescription>Choose a title that helps you find this conversation later.</DialogDescription>
      </DialogHeader>

      {renameSession.isError && <ErrorAlert message={renameSession.error.message} />}

      <form id={formId} noValidate onSubmit={handleSubmit(onSubmit)}>
        <FormField id="rename-title" label="Title" error={errors.title?.message}>
          <Input
            id="rename-title"
            autoComplete="off"
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? 'rename-title-error' : undefined}
            {...register('title')}
          />
        </FormField>
      </form>

      <DialogFooter>
        <Button type="button" variant="outline" disabled={renameSession.isPending} onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" form={formId} disabled={renameSession.isPending}>
          {renameSession.isPending && <Spinner className="size-4 text-primary-foreground" label="Saving" />}
          Save
        </Button>
      </DialogFooter>
    </>
  );
}