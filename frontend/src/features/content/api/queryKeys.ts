type UserId = number | undefined;

const root = (userId: UserId) => ['content', userId] as const;

export const contentKeys = {
  units: (userId: UserId) => [...root(userId), 'units'] as const,
  unit: (userId: UserId, unitId: number) => [...root(userId), 'unit', unitId] as const,
  lesson: (userId: UserId, lessonId: number) => [...root(userId), 'lesson', lessonId] as const,
  lessonSummary: (userId: UserId, lessonId: number) => [...root(userId), 'lesson-summary', lessonId] as const,
  materials: (userId: UserId, lessonId: number) => [...root(userId), 'materials', lessonId] as const,
};