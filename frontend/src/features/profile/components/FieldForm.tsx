// src/features/profile/components/FieldForm.tsx
import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { ApiError } from '@/shared/api/apiError';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { FormField } from '@/shared/components/FormField';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';

export interface FieldMutation {
  mutate: (value: string) => void;
  reset: () => void;
  isPending: boolean;
  isError: boolean;
  isSuccess: boolean;
  error: ApiError | null;
}

interface FieldFormProps {
  id: string;
  label: string;
  value: string;
  schema: z.ZodType<string, string>;
  mutation: FieldMutation;
  submitLabel: string;
  type?: 'text' | 'email';
  autoComplete?: string;
  placeholder?: string;
  description?: string;
}

export function FieldForm(props: FieldFormProps) {
  return <FieldFormInner key={props.value} {...props} />;
}

function FieldFormInner({
  id,
  label,
  value,
  schema,
  mutation,
  submitLabel,
  type = 'text',
  autoComplete,
  placeholder,
  description,
}: FieldFormProps) {
  const formSchema = useMemo(() => z.object({ value: schema }), [schema]);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<{ value: string }>({
    resolver: zodResolver(formSchema),
    defaultValues: { value },
  });

  const error = errors.value?.message;
  const describedBy = error ? `${id}-error` : description ? `${id}-description` : undefined;

  return (
    <form noValidate onSubmit={handleSubmit((values) => mutation.mutate(values.value))} className="space-y-3">
      {mutation.isError && <ErrorAlert message={mutation.error?.message ?? 'Something went wrong.'} />}

      <FormField id={id} label={label} error={error}>
        <Input
          id={id}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...register('value', { onChange: () => mutation.reset() })}
        />
      </FormField>
      {description && (
        <p id={`${id}-description`} className="text-xs text-muted-foreground">
          {description}
        </p>
      )}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={!isDirty || mutation.isPending}>
          {mutation.isPending && <Spinner className="size-4 text-primary-foreground" label="Saving" />}
          {submitLabel}
        </Button>
        {mutation.isSuccess && (
          <p role="status" className="text-sm text-student">
            Saved.
          </p>
        )}
      </div>
    </form>
  );
}