// src/features/admin-users/components/ResetPasswordDialog.tsx
import { useId } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { FormField } from '@/shared/components/FormField';
import { PasswordInput } from '@/shared/components/PasswordInput';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { useResetPassword } from '../api/mutations';
import { resetPasswordSchema, type ResetPasswordFormValues } from '../model/schemas';
import type { ManagedUser } from '../model/types';

interface ResetPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: ManagedUser | null;
}

export function ResetPasswordDialog({ open, onOpenChange, user }: ResetPasswordDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {user && <ResetPasswordForm user={user} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function ResetPasswordForm({ user, onDone }: { user: ManagedUser; onDone: () => void }) {
  const formId = useId();
  const resetPassword = useResetPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '' },
  });

  const onSubmit = ({ newPassword }: ResetPasswordFormValues) => {
    resetPassword.mutate({ userId: user.id, newPassword }, { onSuccess: onDone });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Reset password</DialogTitle>
        <DialogDescription>
          Set a new password for {user.fullName}. Their current sessions are revoked, so they must sign in again.
        </DialogDescription>
      </DialogHeader>

      {resetPassword.isError && <ErrorAlert message={resetPassword.error.message} />}

      <form id={formId} noValidate autoComplete="off" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField id="reset-user-password" label="New password" error={errors.newPassword?.message}>
          <PasswordInput
            id="reset-user-password"
            autoComplete="new-password"
            aria-invalid={errors.newPassword ? true : undefined}
            aria-describedby={errors.newPassword ? 'reset-user-password-error' : undefined}
            {...register('newPassword')}
          />
        </FormField>
      </form>

      <DialogFooter>
        <Button type="button" variant="outline" disabled={resetPassword.isPending} onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" form={formId} disabled={resetPassword.isPending}>
          {resetPassword.isPending && <Spinner className="size-4 text-primary-foreground" label="Saving" />}
          Reset password
        </Button>
      </DialogFooter>
    </>
  );
}