export type LessonStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

/** Mirrors StudentLessonProgressDto. */
export interface LessonProgress {
  id: number;
  studentId: number;
  lessonId: number;
  status: LessonStatus;
  completionPct: number;
  xpAwarded: number | null;
  startedAt: string | null;
  lastAccessedAt: string | null;
  completedAt: string | null;
}

/** Mirrors StudentUnitProgressDto. */
export interface UnitProgress {
  unitId: number;
  studentId: number;
  totalLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  notStartedLessons: number;
  unitCompletionPct: number;
}

/** Mirrors StudentSummaryDto. A student who never attempted anything gets level 1 and zeros. */
export interface StudentSummary {
  studentId: number;
  xpTotal: number;
  level: number;
  completedLessonsCount: number;
  inProgressLessonsCount: number;
}

/** Mirrors ExerciseAttemptDto. `score` is 0-100. */
export interface ExerciseAttempt {
  id: number;
  studentId: number;
  exerciseId: number;
  attemptNumber: number;
  submittedAt: string;
  submittedAnswer: Readonly<Record<string, unknown>>;
  isCorrect: boolean;
  score: number;
  feedbackText: string | null;
}

/** Mirrors SubmitAttemptRequest. */
export interface SubmitAttemptRequest {
  exerciseId: number;
  submittedAnswer: Readonly<Record<string, unknown>>;
}