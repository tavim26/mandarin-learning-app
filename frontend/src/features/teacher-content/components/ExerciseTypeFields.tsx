// src/features/teacher-content/components/ExerciseTypeFields.tsx
import { Plus, X } from 'lucide-react';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import type { ExerciseType } from '@/features/content';
import { FormField } from '@/shared/components/FormField';
import { countBlanks } from '@/shared/lib/blanks';
import { pluralize } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Textarea } from '@/shared/ui/textarea';
import { EXERCISE_LIMITS, type ExerciseFormValues } from '../model/exerciseForm';
import { TextListField } from './TextListField';

export function ExerciseTypeFields({ type }: { type: ExerciseType }) {
  switch (type) {
    case 'MULTIPLE_CHOICE':
      return <MultipleChoiceFields />;
    case 'TRANSLATION':
      return <TranslationFields />;
    case 'FILL_BLANK':
      return <FillBlankFields />;
    case 'MATCHING':
      return <MatchingFields />;
    case 'ORDERING':
      return <OrderingFields />;
  }
}

function MultipleChoiceFields() {
  const {
    register,
    getValues,
    setValue,
    formState: { errors },
  } = useFormContext<ExerciseFormValues>();

  const handleRemove = (index: number) => {
    const correct = Number(getValues('correctIndex'));
    if (index === correct) {
      setValue('correctIndex', '0');
    } else if (index < correct) {
      setValue('correctIndex', String(correct - 1));
    }
  };

  return (
    <div className="space-y-2">
      <TextListField
        name="options"
        label="Options"
        hint="Select the button next to the correct option."
        itemLabel={(index) => `Option ${index + 1}`}
        addLabel="Add option"
        min={EXERCISE_LIMITS.options.min}
        max={EXERCISE_LIMITS.options.max}
        onRemove={handleRemove}
        leading={(index) => (
          <input
            type="radio"
            value={String(index)}
            aria-label={`Option ${index + 1} is the correct answer`}
            className="size-4 accent-primary"
            {...register('correctIndex')}
          />
        )}
      />
      {errors.correctIndex && (
        <p role="alert" className="text-xs text-destructive">
          {errors.correctIndex.message}
        </p>
      )}
    </div>
  );
}

function TranslationFields() {
  return (
    <TextListField
      name="accepted"
      label="Accepted translations"
      hint="Every translation listed here counts as fully correct. The first one is also shown as the reference when a student's answer is wrong."
      itemLabel={(index) => `Accepted translation ${index + 1}`}
      addLabel="Add translation"
      min={EXERCISE_LIMITS.accepted.min}
      max={EXERCISE_LIMITS.accepted.max}
    />
  );
}

function FillBlankFields() {
  const prompt = useWatch<ExerciseFormValues, 'prompt'>({ name: 'prompt' });
  const blanks = useWatch<ExerciseFormValues, 'blanks'>({ name: 'blanks' });
  const markers = countBlanks(prompt);

  return (
    <div className="space-y-2">
      <TextListField
        name="blanks"
        label="Correct words, in the order of the blanks"
        hint="Students receive these words, shuffled, as a word bank."
        itemLabel={(index) => `Answer for blank ${index + 1}`}
        addLabel="Add answer"
        min={EXERCISE_LIMITS.blanks.min}
        max={EXERCISE_LIMITS.blanks.max}
      />
      <p role="status" className="text-xs text-muted-foreground">
        The sentence has {pluralize(markers, 'blank')} and you gave {pluralize(blanks.length, 'answer')}.
      </p>
    </div>
  );
}

function MatchingFields() {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<ExerciseFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: 'pairs' });
  const listError = errors.pairs?.message;

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">Pairs</legend>
      <p className="text-xs text-muted-foreground">
        Students see the left items in this order and have to match the shuffled right items to them.
      </p>

      <ul className="space-y-2">
        {fields.map((field, index) => {
          const leftError = errors.pairs?.[index]?.left?.message;
          const rightError = errors.pairs?.[index]?.right?.message;
          return (
            <li key={field.id} className="flex items-start gap-2">
              <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
                <div className="space-y-1">
                  <Input
                    autoComplete="off"
                    aria-label={`Left item ${index + 1}`}
                    aria-invalid={leftError ? true : undefined}
                    {...register(`pairs.${index}.left`)}
                  />
                  {leftError && <p className="text-xs text-destructive">{leftError}</p>}
                </div>
                <div className="space-y-1">
                  <Input
                    autoComplete="off"
                    aria-label={`Right item ${index + 1}`}
                    aria-invalid={rightError ? true : undefined}
                    {...register(`pairs.${index}.right`)}
                  />
                  {rightError && <p className="text-xs text-destructive">{rightError}</p>}
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove pair ${index + 1}`}
                disabled={fields.length <= EXERCISE_LIMITS.pairs.min}
                onClick={() => remove(index)}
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
        disabled={fields.length >= EXERCISE_LIMITS.pairs.max}
        onClick={() => append({ left: '', right: '' })}
      >
        <Plus />
        Add pair
      </Button>
    </fieldset>
  );
}

function OrderingFields() {
  const {
    register,
    formState: { errors },
  } = useFormContext<ExerciseFormValues>();

  return (
    <div className="space-y-4">
      <TextListField
        name="words"
        label="Words in the correct order"
        hint="Add each word as a separate item, in the order of the finished sentence. Students receive them shuffled."
        itemLabel={(index) => `Word ${index + 1}`}
        addLabel="Add word"
        min={EXERCISE_LIMITS.words.min}
        max={EXERCISE_LIMITS.words.max}
        reorderable
      />

      <FormField id="exercise-hint" label="Translation hint (optional)" error={errors.hint?.message}>
        <Textarea
          id="exercise-hint"
          rows={2}
          aria-invalid={errors.hint ? true : undefined}
          aria-describedby={errors.hint ? 'exercise-hint-error' : undefined}
          {...register('hint')}
        />
      </FormField>
    </div>
  );
}