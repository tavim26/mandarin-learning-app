// src/features/admin-overview/api/queryKeys.ts
type UserId = number | undefined;

const root = (userId: UserId) => ['admin-overview', userId] as const;

export const overviewKeys = {
  progress: (userId: UserId) => [...root(userId), 'progress'] as const,
  units: (userId: UserId) => [...root(userId), 'units'] as const,
};