// src/features/teacher-content/components/LessonFormDialog.tsx
import { useId } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { LessonSummary } from '@/features/content';
import { ErrorAlert } from '@/shared/components/ErrorAlert';
import { FormField } from '@/shared/components/FormField';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { Textarea } from '@/shared/ui/textarea';
import { useCreateLesson, useUpdateLesson } from '../api/mutations';
import { lessonDefaults, lessonSchema, toLessonRequest, type LessonFormValues } from '../model/schemas';

interface LessonFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  unitId: number;
  lesson: LessonSummary | null;
  nextOrderIndex: number;
}

export function LessonFormDialog({ open, onOpenChange, unitId, lesson, nextOrderIndex }: LessonFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <LessonForm
          unitId={unitId}
          lesson={lesson}
          nextOrderIndex={nextOrderIndex}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function LessonForm({
  unitId,
  lesson,
  nextOrderIndex,
  onDone,
}: {
  unitId: number;
  lesson: LessonSummary | null;
  nextOrderIndex: number;
  onDone: () => void;
}) {
  const formId = useId();
  const createLesson = useCreateLesson();
  const updateLesson = useUpdateLesson();
  const mutation = lesson ? updateLesson : createLesson;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LessonFormValues>({
    resolver: zodResolver(lessonSchema),
    defaultValues: lessonDefaults(lesson, nextOrderIndex),
  });

  const onSubmit = (values: LessonFormValues) => {
    const request = toLessonRequest(unitId, values);
    if (lesson) {
      updateLesson.mutate({ lessonId: lesson.id, request }, { onSuccess: onDone });
    } else {
      createLesson.mutate(request, { onSuccess: onDone });
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{lesson ? 'Edit lesson' : 'New lesson'}</DialogTitle>
        <DialogDescription>
          {lesson
            ? 'Change the details of this lesson.'
            : 'You can add exercises and materials once the lesson is created.'}
        </DialogDescription>
      </DialogHeader>

      {mutation.isError && <ErrorAlert message={mutation.error.message} />}

      <form id={formId} noValidate autoComplete="off" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField id="lesson-title" label="Title" error={errors.title?.message}>
          <Input
            id="lesson-title"
            autoComplete="off"
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? 'lesson-title-error' : undefined}
            {...register('title')}
          />
        </FormField>

        <FormField id="lesson-description" label="Description (optional)" error={errors.description?.message}>
          <Textarea
            id="lesson-description"
            rows={3}
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={errors.description ? 'lesson-description-error' : undefined}
            {...register('description')}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="lesson-xp" label="XP reward" error={errors.xpReward?.message}>
            <Input
              id="lesson-xp"
              type="number"
              inputMode="numeric"
              min={0}
              max={1000}
              step={1}
              aria-invalid={errors.xpReward ? true : undefined}
              aria-describedby={errors.xpReward ? 'lesson-xp-error' : undefined}
              {...register('xpReward')}
            />
          </FormField>

          <FormField id="lesson-order" label="Position" error={errors.orderIndex?.message}>
            <Input
              id="lesson-order"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              aria-invalid={errors.orderIndex ? true : undefined}
              aria-describedby={errors.orderIndex ? 'lesson-order-error' : undefined}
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
          {lesson ? 'Save changes' : 'Create lesson'}
        </Button>
      </DialogFooter>
    </>
  );
}