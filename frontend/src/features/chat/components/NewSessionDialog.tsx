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
import { useCreateSession } from '../api/mutations';
import { newSessionSchema, toCreateRequest, type NewSessionValues } from '../model/schemas';
import type { ChatSession } from '../model/types';

interface NewSessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (session: ChatSession) => void;
}

export function NewSessionDialog({ open, onOpenChange, onCreated }: NewSessionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {/* Mounted only while open, so the form starts empty every time. */}
        <NewSessionForm
          onCancel={() => onOpenChange(false)}
          onCreated={(session) => {
            onOpenChange(false);
            onCreated(session);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

function NewSessionForm({ onCancel, onCreated }: { onCancel: () => void; onCreated: (session: ChatSession) => void }) {
  const formId = useId();
  const createSession = useCreateSession();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NewSessionValues>({
    resolver: zodResolver(newSessionSchema),
    defaultValues: { title: '', customInstructions: '' },
  });

  const onSubmit = (values: NewSessionValues) => {
    createSession.mutate(toCreateRequest(values), { onSuccess: onCreated });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>New conversation</DialogTitle>
        <DialogDescription>
          Both fields are optional. Without a title, the first message becomes the title.
        </DialogDescription>
      </DialogHeader>

      {createSession.isError && <ErrorAlert message={createSession.error.message} />}

      <form id={formId} noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField id="chat-title" label="Title" error={errors.title?.message}>
          <Input
            id="chat-title"
            autoComplete="off"
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? 'chat-title-error' : undefined}
            {...register('title')}
          />
        </FormField>
        <FormField id="chat-instructions" label="Custom instructions" error={errors.customInstructions?.message}>
          <Textarea
            id="chat-instructions"
            rows={4}
            placeholder="e.g. Talk to me only in simple HSK 2 Chinese and correct my mistakes."
            aria-invalid={errors.customInstructions ? true : undefined}
            aria-describedby={errors.customInstructions ? 'chat-instructions-error' : undefined}
            {...register('customInstructions')}
          />
        </FormField>
      </form>

      <DialogFooter>
        <Button type="button" variant="outline" disabled={createSession.isPending} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" form={formId} disabled={createSession.isPending}>
          {createSession.isPending && <Spinner className="size-4 text-primary-foreground" label="Creating" />}
          Start conversation
        </Button>
      </DialogFooter>
    </>
  );
}