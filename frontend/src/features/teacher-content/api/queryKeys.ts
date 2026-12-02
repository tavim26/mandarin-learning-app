// src/features/teacher-content/api/queryKeys.ts
type UserId = number | undefined;

const root = (userId: UserId) => ['teacher-content', userId] as const;

export const teacherContentKeys = {
  /** Prefix of every teacher-content query. */
  all: root,
  units: (userId: UserId) => [...root(userId), 'units'] as const,
  unit: (userId: UserId, unitId: number) => [...root(userId), 'unit', unitId] as const,
  lessons: (userId: UserId, unitId: number) => [...root(userId), 'lessons', unitId] as const,
  lesson: (userId: UserId, lessonId: number) => [...root(userId), 'lesson', lessonId] as const,
  
  materials: (userId: UserId, lessonId: number) => [...root(userId), 'materials', lessonId] as const,
  stats: (userId: UserId) => [...root(userId), 'stats'] as const,
};