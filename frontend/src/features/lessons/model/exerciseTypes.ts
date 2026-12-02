import type { ExerciseType } from '@/features/content';

export const EXERCISE_TYPE_LABELS: Record<ExerciseType, string> = {
  MULTIPLE_CHOICE: 'Multiple choice',
  TRANSLATION: 'Translation',
  FILL_BLANK: 'Fill in the blanks',
  MATCHING: 'Matching',
  ORDERING: 'Sentence ordering',
};