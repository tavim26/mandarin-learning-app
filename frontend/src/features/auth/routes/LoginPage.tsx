import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { FormField } from '@/shared/components/FormField';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { useLogin } from '../api/useAuthMutations';
import { AuthCard } from '../components/AuthCard';
import { readAuthLocationState } from '../model/locationState';
import { loginSchema, type LoginFormValues } from '../model/schemas';
import { useAuthNotice } from '../model/authStore';

export function LoginPage() {
  const location = useLocation();
  const { registeredEmail } = readAuthLocationState(location.state);
  const login = useLogin();
  const notice = useAuthNotice();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: registeredEmail ?? '', password: '' },
  });

  const onSubmit = (values: LoginFormValues) => login.mutate(values);

  return (
    <AuthCard
      title="Sign in"
      description="Enter your credentials to continue."
      footer={
        <p>
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-medium text-primary hover:underline">
            Register
          </Link>
        </p>
      }
    >
      {registeredEmail && !login.isError && (
        <p role="status" className="rounded-lg border border-student/30 bg-student/5 px-3 py-2.5 text-sm text-student">
          Account created. You can sign in now.
        </p>
      )}
      {notice === 'password-changed' && !login.isError && (
        <p role="status" className="rounded-lg border border-student/30 bg-student/5 px-3 py-2.5 text-sm text-student">
          Your password was changed. Sign in again with the new password.
        </p>
      )}
      {login.isError && <ErrorAlert message={login.error.message} />}

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField id="email" label="Email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="email@example.com"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'email-error' : undefined}
            {...register('email')}
          />
        </FormField>

        <FormField id="password" label="Password" error={errors.password?.message}>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? 'password-error' : undefined}
            {...register('password')}
          />
        </FormField>

        <Button type="submit" className="w-full" disabled={login.isPending}>
          {login.isPending && <Spinner className="size-4 text-primary-foreground" label="Signing in" />}
          {login.isPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </AuthCard>
  );
}