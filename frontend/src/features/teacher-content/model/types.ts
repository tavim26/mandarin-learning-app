// src/features/teacher-content/model/types.ts
import type { ExerciseType, LessonSummary } from '@/features/content';

export interface UnitRequest {
  title: string;
  description?: string;
  hskLevel?: number;
  orderIndex: number;
}

export interface LessonRequest {
  unitId: number;
  title: string;
  description?: string;
  xpReward: number;
  orderIndex: number;
}

export type AuthoringContentByType = {
  MULTIPLE_CHOICE: { options: string[]; correctIndex: number };
  TRANSLATION: { acceptedAnswers: string[] };
  FILL_BLANK: { correctAnswers: string[] };
  MATCHING: { pairs: { left: string; right: string }[] };
  ORDERING: { words: string[]; correctOrder: string[]; translation?: string };
};

export type AuthoredExercise = {
  [T in ExerciseType]: {
    id: number;
    lessonId: number;
    type: T;
    prompt: string;
    difficulty: number | null;
    contentData: AuthoringContentByType[T];
  };
}[ExerciseType];

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export type ExerciseRequest = DistributiveOmit<AuthoredExercise, 'id'>;

export interface TeacherLesson extends LessonSummary {
  exercises: AuthoredExercise[];
}


export type MaterialType = 'pdf' | 'word' | 'image' | 'audio' | 'video' | 'link';

export interface MaterialRequest {
  lessonId: number;
  title: string;
  type: MaterialType;
  url: string;
}

export type MaterialInput =
  | { kind: 'link'; lessonId: number; title: string; url: string }
  | { kind: 'file'; lessonId: number; title: string; file: File };




export interface UnitStats {
  unitId: number;
  title: string;
  hskLevel: number | null;
  orderIndex: number | null;
  lessonCount: number;
  exerciseCount: number;
  totalXp: number;
  exerciseTypes: Partial<Record<ExerciseType, number>>;
}

export interface TeacherStats {
  totalUnits: number;
  totalLessons: number;
  totalExercises: number;
  totalXp: number;
  exerciseTypes: Partial<Record<ExerciseType, number>>;
  units: UnitStats[];
}