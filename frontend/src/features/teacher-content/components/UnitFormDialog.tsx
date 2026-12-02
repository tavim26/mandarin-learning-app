// src/features/teacher-content/components/UnitFormDialog.tsx
import { useId } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import type { CourseUnit } from '@/features/content';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { FormField } from '@/shared/components/FormField';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Textarea } from '@/shared/ui/textarea';
import { useCreateUnit, useUpdateUnit } from '../api/mutations';
import {
  HSK_VALUES,
  NO_HSK_LEVEL,
  toUnitRequest,
  unitDefaults,
  unitSchema,
  type UnitFormValues,
} from '../model/schemas';

interface UnitFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The unit to edit, or null to create a new one. */
  unit: CourseUnit | null;
  /** Pre-filled position for a new unit. */
  nextOrderIndex: number;
}

export function UnitFormDialog({ open, onOpenChange, unit, nextOrderIndex }: UnitFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {/* Mounted only while open, so the form starts from fresh defaults every time. */}
        <UnitForm unit={unit} nextOrderIndex={nextOrderIndex} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function UnitForm({
  unit,
  nextOrderIndex,
  onDone,
}: {
  unit: CourseUnit | null;
  nextOrderIndex: number;
  onDone: () => void;
}) {
  const formId = useId();
  const createUnit = useCreateUnit();
  const updateUnit = useUpdateUnit();
  const mutation = unit ? updateUnit : createUnit;

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<UnitFormValues>({
    resolver: zodResolver(unitSchema),
    defaultValues: unitDefaults(unit, nextOrderIndex),
  });

  const onSubmit = (values: UnitFormValues) => {
    const request = toUnitRequest(values);
    if (unit) {
      updateUnit.mutate({ unitId: unit.id, request }, { onSuccess: onDone });
    } else {
      createUnit.mutate(request, { onSuccess: onDone });
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{unit ? 'Edit unit' : 'New unit'}</DialogTitle>
        <DialogDescription>
          {unit
            ? 'Change the details of this unit. Students see the update right away.'
            : 'A unit groups related lessons under one topic and HSK level.'}
        </DialogDescription>
      </DialogHeader>

      {mutation.isError && <ErrorAlert message={mutation.error.message} />}

      <form id={formId} noValidate autoComplete="off" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField id="unit-title" label="Title" error={errors.title?.message}>
          <Input
            id="unit-title"
            autoComplete="off"
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? 'unit-title-error' : undefined}
            {...register('title')}
          />
        </FormField>

        <FormField id="unit-description" label="Description (optional)" error={errors.description?.message}>
          <Textarea
            id="unit-description"
            rows={3}
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={errors.description ? 'unit-description-error' : undefined}
            {...register('description')}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="unit-hsk" label="HSK level" error={errors.hskLevel?.message}>
            <Controller
              control={control}
              name="hskLevel"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="unit-hsk" className="w-full" onBlur={field.onBlur}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_HSK_LEVEL}>No level</SelectItem>
                    {HSK_VALUES.map((value) => (
                      <SelectItem key={value} value={value}>
                        HSK {value}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>

          <FormField id="unit-order" label="Position" error={errors.orderIndex?.message}>
            <Input
              id="unit-order"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              aria-invalid={errors.orderIndex ? true : undefined}
              aria-describedby={errors.orderIndex ? 'unit-order-error' : undefined}
              {...register('orderIndex')}
            />
          </FormField>
        </div>
      </form>

      <DialogFooter>
        <Button type="button" variant="outline" disabled={mutation.isPending} onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" form={formId} disabled={mutation.isPending}>
          {mutation.isPending && <Spinner className="size-4 text-primary-foreground" label="Saving" />}
          {unit ? 'Save changes' : 'Create unit'}
        </Button>
      </DialogFooter>
    </>
  );
}