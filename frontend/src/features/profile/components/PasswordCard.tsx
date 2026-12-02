// src/features/profile/components/PasswordCard.tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { FormField } from '@/shared/components/FormField';
import { PasswordInput } from '@/shared/components/PasswordInput';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import { useChangePassword } from '../api/mutations';
import { changePasswordSchema, type ChangePasswordFormValues } from '../model/schemas';
import { ProfileCard } from './ProfileCard';

export function PasswordCard() {
  return (
    <ProfileCard
      icon={Lock}
      title="Password"
      description="After you change it you are signed out everywhere and sign in again with the new password."
    >
      <ChangePasswordForm />
    </ProfileCard>
  );
}

function ChangePasswordForm() {
  const changePassword = useChangePassword();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const onSubmit = ({ currentPassword, newPassword }: ChangePasswordFormValues) => {
    changePassword.mutate(
      { currentPassword, newPassword },
      {
        onError: (error) => {
          if (error.status === 400) {
            setError(error.fieldErrors.newPassword ? 'newPassword' : 'currentPassword', {
              type: 'server',
              message: error.message,
            });
          }
        },
      },
    );
  };

  const showAlert = changePassword.isError && changePassword.error.status !== 400;

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {showAlert && <ErrorAlert message={changePassword.error.message} />}

      <FormField id="profile-current-password" label="Current password" error={errors.currentPassword?.message}>
        <PasswordInput
          id="profile-current-password"
          autoComplete="current-password"
          aria-invalid={errors.currentPassword ? true : undefined}
          aria-describedby={errors.currentPassword ? 'profile-current-password-error' : undefined}
          {...register('currentPassword')}
        />
      </FormField>

      <FormField id="profile-new-password" label="New password" error={errors.newPassword?.message}>
        <PasswordInput
          id="profile-new-password"
          autoComplete="new-password"
          aria-invalid={errors.newPassword ? true : undefined}
          aria-describedby={errors.newPassword ? 'profile-new-password-error' : undefined}
          {...register('newPassword')}
        />
      </FormField>

      <FormField id="profile-confirm-password" label="Confirm new password" error={errors.confirmPassword?.message}>
        <PasswordInput
          id="profile-confirm-password"
          autoComplete="new-password"
          aria-invalid={errors.confirmPassword ? true : undefined}
          aria-describedby={errors.confirmPassword ? 'profile-confirm-password-error' : undefined}
          {...register('confirmPassword')}
        />
      </FormField>

      <Button type="submit" disabled={changePassword.isPending}>
        {changePassword.isPending && <Spinner className="size-4 text-primary-foreground" label="Changing password" />}
        Change password
      </Button>
    </form>
  );
}