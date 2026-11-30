export type ExerciseType = 'MULTIPLE_CHOICE' | 'TRANSLATION' | 'FILL_BLANK' | 'MATCHING' | 'ORDERING';

type ContentByType = {
  MULTIPLE_CHOICE: { options: string[] };
  TRANSLATION: Record<string, unknown>;
  FILL_BLANK: { wordBank: string[] };
  MATCHING: { leftItems: string[]; rightItems: string[] };
  ORDERING: { words: string[]; translation?: string };
};

/** What a student submits per exercise type. Mirrors the keys read by EvaluationService. */
export type AnswerByType = {
  MULTIPLE_CHOICE: { selectedIndex: number };
  TRANSLATION: { translation: string };
  FILL_BLANK: { answers: string[] };
  MATCHING: { matches: Record<string, string> };
  ORDERING: { order: string[] };
};

export type SubmittedAnswer = AnswerByType[ExerciseType];

/** Mirrors ExerciseDto as seen by a student; discriminated by `type`. */
export type Exercise = {
  [T in ExerciseType]: {
    id: number;
    lessonId: number;
    type: T;
    prompt: string;
    difficulty: number | null;
    contentData: ContentByType[T];
  };
}[ExerciseType];

export type ExerciseOf<T extends ExerciseType> = Extract<Exercise, { type: T }>;
export type AnswerOf<T extends ExerciseType> = AnswerByType[T];

/** Mirrors CourseUnitDto. */
export interface CourseUnit {
  id: number;
  title: string;
  description: string | null;
  hskLevel: number | null;
  orderIndex: number | null;
  createdByTeacherId: number | null;
}

/** Mirrors LessonDto without its exercises (what the unit endpoint returns). */
export interface LessonSummary {
  id: number;
  unitId: number;
  title: string;
  description: string | null;
  xpReward: number | null;
  orderIndex: number | null;
}

/** Mirrors CourseUnitFullDto. */
export interface CourseUnitFull {
  id: number;
  title: string;
  description: string | null;
  hskLevel: number | null;
  orderIndex: number | null;
  lessons: LessonSummary[];
}

/** Mirrors LessonDto from GET /lessons/{id}, which includes the exercises. */
export interface Lesson extends LessonSummary {
  exercises: Exercise[];
}

export interface LessonMaterial {
  id: number;
  lessonId: number;
  title: string;
  type: string;
  url: string;
}