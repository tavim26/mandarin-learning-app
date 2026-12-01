// Public API of the progress feature. Other modules import from '@/features/progress' only.
export { useSubmitAttempt } from './api/mutations';
export { useInProgressLessons, useLessonProgressMap, useStudentSummary, useUnitProgress } from './api/queries';
export { levelProgress, XP_PER_LEVEL } from './model/level';

export type {
  ExerciseAttempt,
  LessonProgress,
  LessonStatus,
  StudentSummary,
  UnitProgress,
} from './model/types';