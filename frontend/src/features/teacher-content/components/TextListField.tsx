// src/features/teacher-content/components/TextListField.tsx
import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import type { ExerciseFormValues } from '../model/exerciseForm';

export type TextListName = 'options' | 'accepted' | 'blanks' | 'words';

interface TextListFieldProps {
  name: TextListName;
  label: string;
  hint?: string;
  itemLabel: (index: number) => string;
  addLabel: string;
  min: number;
  max: number;
  reorderable?: boolean;
  leading?: (index: number) => ReactNode;
  onRemove?: (index: number) => void;
}

export function TextListField({
  name,
  label,
  hint,
  itemLabel,
  addLabel,
  min,
  max,
  reorderable = false,
  leading,
  onRemove,
}: TextListFieldProps) {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<ExerciseFormValues>();
  const { fields, append, remove, move } = useFieldArray({ control, name });

  const listError = errors[name]?.message;

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{label}</legend>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}

      <ul className="space-y-2">
        {fields.map((field, index) => {
          const itemError = errors[name]?.[index]?.value?.message;
          const inputId = `${name}-${index}`;
          return (
            <li key={field.id} className="flex items-start gap-2">
              {leading && <span className="flex h-8 items-center">{leading(index)}</span>}

              <div className="min-w-0 flex-1 space-y-1">
                <Input
                  id={inputId}
                  autoComplete="off"
                  aria-label={itemLabel(index)}
                  aria-invalid={itemError ? true : undefined}
                  aria-describedby={itemError ? `${inputId}-error` : undefined}
                  {...register(`${name}.${index}.value`)}
                />
                {itemError && (
                  <p id={`${inputId}-error`} className="text-xs text-destructive">
                    {itemError}
                  </p>
                )}
              </div>

              {reorderable && (
                <>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Move ${itemLabel(index)} up`}
                    disabled={index === 0}
                    onClick={() => move(index, index - 1)}
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Move ${itemLabel(index)} down`}
                    disabled={index === fields.length - 1}
                    onClick={() => move(index, index + 1)}
                  >
                    <ArrowDown />
                  </Button>
                </>
              )}

              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove ${itemLabel(index)}`}
                disabled={fields.length <= min}
                onClick={() => {
                  onRemove?.(index);
                  remove(index);
                }}
              >
                <X />
              </Button>
            </li>
          );
        })}
      </ul>

      {listError && (
        <p role="alert" className="text-xs text-destructive">
          {listError}
        </p>
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={fields.length >= max}
        onClick={() => append({ value: '' })}
      >
        <Plus />
        {addLabel}
      </Button>
    </fieldset>
  );
}