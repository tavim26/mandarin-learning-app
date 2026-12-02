type UserId = number | undefined;

const root = (userId: UserId) => ['progress', userId] as const;

export const progressKeys = {
  all: root,
  lessons: (userId: UserId) => [...root(userId), 'lessons'] as const,
  inProgress: (userId: UserId) => [...root(userId), 'in-progress'] as const,
  unit: (userId: UserId, unitId: number) => [...root(userId), 'unit', unitId] as const,
  summary: (userId: UserId) => [...root(userId), 'summary'] as const,
};