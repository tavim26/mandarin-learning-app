// src/features/admin-users/components/EditUserDialog.tsx
import { useId, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { FormField } from '@/shared/components/FormField';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { useUpdateUser } from '../api/mutations';
import { diffUser, editUserSchema, type EditUserFormValues } from '../model/schemas';
import type { ManagedUser } from '../model/types';
import { PROFILE_LABEL } from '../model/users';

interface EditUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: ManagedUser | null;
}

export function EditUserDialog({ open, onOpenChange, user }: EditUserDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {/* Mounted only while open, so the form starts from the user's current values every time. */}
        {user && <EditUserForm user={user} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function EditUserForm({ user, onDone }: { user: ManagedUser; onDone: () => void }) {
  const formId = useId();
  const updateUser = useUpdateUser();
  const hasProfile = user.profile !== null;
  const schema = useMemo(() => editUserSchema(user.role, hasProfile), [user.role, hasProfile]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditUserFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: user.fullName, email: user.email, profile: user.profile ?? '' },
  });

  const onSubmit = (values: EditUserFormValues) => {
    const changes = diffUser(user, values);
    if (Object.keys(changes).length === 0) {
      onDone();
      return;
    }
    updateUser.mutate({ user, changes }, { onSuccess: onDone });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Edit user</DialogTitle>
        <DialogDescription>
          Update the account details of {user.fullName}. The role of an account cannot be changed.
        </DialogDescription>
      </DialogHeader>

      {updateUser.isError && <ErrorAlert message={updateUser.error.message} />}

      <form id={formId} noValidate autoComplete="off" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField id="edit-user-name" label="Full name" error={errors.fullName?.message}>
          <Input
            id="edit-user-name"
            autoComplete="off"
            aria-invalid={errors.fullName ? true : undefined}
            aria-describedby={errors.fullName ? 'edit-user-name-error' : undefined}
            {...register('fullName')}
          />
        </FormField>

        <FormField id="edit-user-email" label="Email" error={errors.email?.message}>
          <Input
            id="edit-user-email"
            type="email"
            autoComplete="off"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'edit-user-email-error' : undefined}
            {...register('email')}
          />
        </FormField>

        <FormField id="edit-user-profile" label={PROFILE_LABEL[user.role]} error={errors.profile?.message}>
          <Input
            id="edit-user-profile"
            autoComplete="off"
            placeholder="Not set"
            aria-invalid={errors.profile ? true : undefined}
            aria-describedby={errors.profile ? 'edit-user-profile-error' : undefined}
            {...register('profile')}
          />
        </FormField>
      </form>

      <DialogFooter>
        <Button type="button" variant="outline" disabled={updateUser.isPending} onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" form={formId} disabled={updateUser.isPending}>
          {updateUser.isPending && <Spinner className="size-4 text-primary-foreground" label="Saving" />}
          Save changes
        </Button>
      </DialogFooter>
    </>
  );
}