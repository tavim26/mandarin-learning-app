// src/features/teacher-content/components/ExerciseFormDialog.tsx
import { useId } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, FormProvider, useForm, useWatch } from 'react-hook-form';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { FormField } from '@/shared/components/FormField';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Textarea } from '@/shared/ui/textarea';
import { useCreateExercise, useUpdateExercise } from '../api/mutations';
import {
  DIFFICULTY_VALUES,
  exerciseDefaults,
  exerciseSchema,
  NO_DIFFICULTY,
  toExerciseRequest,
  type ExerciseFormValues,
} from '../model/exerciseForm';
import { EXERCISE_TYPE_META, EXERCISE_TYPES } from '../model/exerciseTypes';
import type { AuthoredExercise } from '../model/types';
import { ExerciseTypeFields } from './ExerciseTypeFields';

interface ExerciseFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lessonId: number;
  /** The exercise to edit, or null to create a new one. */
  exercise: AuthoredExercise | null;
}

export function ExerciseFormDialog({ open, onOpenChange, lessonId, exercise }: ExerciseFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        {/* Mounted only while open, so the form starts from fresh defaults every time. */}
        <ExerciseForm lessonId={lessonId} exercise={exercise} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function ExerciseForm({
  lessonId,
  exercise,
  onDone,
}: {
  lessonId: number;
  exercise: AuthoredExercise | null;
  onDone: () => void;
}) {
  const formId = useId();
  const createExercise = useCreateExercise();
  const updateExercise = useUpdateExercise();
  const mutation = exercise ? updateExercise : createExercise;

  const methods = useForm<ExerciseFormValues>({
    resolver: zodResolver(exerciseSchema),
    defaultValues: exerciseDefaults(exercise),
  });
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = methods;

  const type = useWatch({ control, name: 'type' });
  const meta = EXERCISE_TYPE_META[type];

  const onSubmit = (values: ExerciseFormValues) => {
    const request = toExerciseRequest(lessonId, values);
    if (exercise) {
      updateExercise.mutate({ exerciseId: exercise.id, request }, { onSuccess: onDone });
    } else {
      createExercise.mutate(request, { onSuccess: onDone });
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{exercise ? 'Edit exercise' : 'New exercise'}</DialogTitle>
        <DialogDescription>
          {exercise
            ? 'The type of an existing exercise cannot be changed. Delete it and create a new one instead.'
            : meta.description}
        </DialogDescription>
      </DialogHeader>

      {mutation.isError && <ErrorAlert message={mutation.error.message} />}

      <FormProvider {...methods}>
        <form id={formId} noValidate autoComplete="off" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="exercise-type" label="Type" error={errors.type?.message}>
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange} disabled={exercise !== null}>
                    <SelectTrigger id="exercise-type" className="w-full" onBlur={field.onBlur}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EXERCISE_TYPES.map((value) => (
                        <SelectItem key={value} value={value}>
                          {EXERCISE_TYPE_META[value].label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>

            <FormField id="exercise-difficulty" label="Difficulty" error={errors.difficulty?.message}>
              <Controller
                control={control}
                name="difficulty"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="exercise-difficulty" className="w-full" onBlur={field.onBlur}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NO_DIFFICULTY}>Not set</SelectItem>
                      {DIFFICULTY_VALUES.map((value) => (
                        <SelectItem key={value} value={value}>
                          {value} of 5
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
          </div>

          <div className="space-y-1.5">
            <FormField id="exercise-prompt" label={meta.promptLabel} error={errors.prompt?.message}>
              <Textarea
                id="exercise-prompt"
                rows={3}
                aria-invalid={errors.prompt ? true : undefined}
                aria-describedby={errors.prompt ? 'exercise-prompt-error' : undefined}
                {...register('prompt')}
              />
            </FormField>
            {meta.promptHelp && <p className="text-xs text-muted-foreground">{meta.promptHelp}</p>}
          </div>

          <ExerciseTypeFields type={type} />
        </form>
      </FormProvider>

      <DialogFooter>
        <Button type="button" variant="outline" disabled={mutation.isPending} onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" form={formId} disabled={mutation.isPending}>
          {mutation.isPending && <Spinner className="size-4 text-primary-foreground" label="Saving" />}
          {exercise ? 'Save changes' : 'Create exercise'}
        </Button>
      </DialogFooter>
    </>
  );
}