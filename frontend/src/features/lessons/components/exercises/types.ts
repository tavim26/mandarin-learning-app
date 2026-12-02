import type { AnswerOf, ExerciseOf, ExerciseType } from '@/features/content';

export interface ExerciseInputProps<T extends ExerciseType> {
  exercise: ExerciseOf<T>;
  disabled: boolean;
  onAnswerChange: (answer: AnswerOf<T> | null) => void;
}