// src/features/admin-users/components/CreateUserDialog.tsx
import { useId } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { FormField } from '@/shared/components/FormField';
import { PasswordInput } from '@/shared/components/PasswordInput';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { useCreateUser } from '../api/mutations';
import { createUserSchema, type CreateUserFormValues } from '../model/schemas';

interface CreateUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateUserDialog({ open, onOpenChange }: CreateUserDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {/* Mounted only while open*/}
        <CreateUserForm onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function CreateUserForm({ onDone }: { onDone: () => void }) {
  const formId = useId();
  const createUser = useCreateUser();

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { fullName: '', email: '', password: '', role: 'STUDENT' },
  });

  const onSubmit = (values: CreateUserFormValues) => {
    createUser.mutate(values, {
      onSuccess: onDone,
      
      onError: (error) => {
        if (error.status === 409) {
          setError('email', { type: 'server', message: error.message });
        }
      },
    });
  };

  const showAlert = createUser.isError && createUser.error.status !== 409;

  return (
    <>
      <DialogHeader>
        <DialogTitle>New user</DialogTitle>
        <DialogDescription>
          Create a student or teacher account. Share the password with them securely; they can change it later.
        </DialogDescription>
      </DialogHeader>

      {showAlert && <ErrorAlert message={createUser.error.message} />}

      <form id={formId} noValidate autoComplete="off" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField id="create-user-name" label="Full name" error={errors.fullName?.message}>
          <Input
            id="create-user-name"
            autoComplete="off"
            aria-invalid={errors.fullName ? true : undefined}
            aria-describedby={errors.fullName ? 'create-user-name-error' : undefined}
            {...register('fullName')}
          />
        </FormField>

        <FormField id="create-user-email" label="Email" error={errors.email?.message}>
          <Input
            id="create-user-email"
            type="email"
            autoComplete="off"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'create-user-email-error' : undefined}
            {...register('email')}
          />
        </FormField>

        <FormField id="create-user-password" label="Password" error={errors.password?.message}>
          <PasswordInput
            id="create-user-password"
            autoComplete="new-password"
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? 'create-user-password-error' : undefined}
            {...register('password')}
          />
        </FormField>

        <FormField id="create-user-role" label="Role" error={errors.role?.message}>
          <Controller
            control={control}
            name="role"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="create-user-role" className="w-full" onBlur={field.onBlur}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="STUDENT">Student</SelectItem>
                  <SelectItem value="TEACHER">Teacher</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </FormField>
      </form>

      <DialogFooter>
        <Button type="button" variant="outline" disabled={createUser.isPending} onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" form={formId} disabled={createUser.isPending}>
          {createUser.isPending && <Spinner className="size-4 text-primary-foreground" label="Creating" />}
          Create user
        </Button>
      </DialogFooter>
    </>
  );
}