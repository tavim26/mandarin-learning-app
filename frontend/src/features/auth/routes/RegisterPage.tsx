import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { FormField } from '@/shared/components/FormField';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { useRegister } from '../api/useAuthMutations';
import { AuthCard } from '../components/AuthCard';
import type { AuthLocationState } from '../model/locationState';
import { registerSchema, type RegisterFormValues } from '../model/schemas';

const SERVER_FIELDS = ['fullName', 'email', 'password'] as const;
type ServerField = (typeof SERVER_FIELDS)[number];

const isServerField = (field: string): field is ServerField =>
  (SERVER_FIELDS as readonly string[]).includes(field);

export function RegisterPage() {
  const navigate = useNavigate();
  const registerAccount = useRegister();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = ({ fullName, email, password }: RegisterFormValues) => {
    registerAccount.mutate(
      { fullName, email, password },
      {
        onSuccess: () => {
          const state: AuthLocationState = { registeredEmail: email };
          navigate('/login', { replace: true, state });
        },

        onError: (error) => {
          for (const [field, message] of Object.entries(error.fieldErrors)) {
            if (isServerField(field)) {
              setError(field, { message });
            }
          }
        },
      },
    );
  };

  const hasFieldErrors = registerAccount.isError && Object.keys(registerAccount.error.fieldErrors).length > 0;

  return (
    <AuthCard
      title="Create an account"
      description="Start learning Mandarin today."
      footer={
        <p>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      {registerAccount.isError && !hasFieldErrors && <ErrorAlert message={registerAccount.error.message} />}

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField id="fullName" label="Full name" error={errors.fullName?.message}>
          <Input
            id="fullName"
            autoComplete="name"
            aria-invalid={errors.fullName ? true : undefined}
            aria-describedby={errors.fullName ? 'fullName-error' : undefined}
            {...register('fullName')}
          />
        </FormField>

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
            autoComplete="new-password"
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? 'password-error' : undefined}
            {...register('password')}
          />
        </FormField>

        <FormField id="confirmPassword" label="Confirm password" error={errors.confirmPassword?.message}>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            aria-invalid={errors.confirmPassword ? true : undefined}
            aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
            {...register('confirmPassword')}
          />
        </FormField>

        <Button type="submit" className="w-full" disabled={registerAccount.isPending}>
          {registerAccount.isPending && <Spinner className="size-4 text-primary-foreground" label="Creating account" />}
          {registerAccount.isPending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthCard>
  );
}