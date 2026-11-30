// src/features/profile/api/queryKeys.ts
type UserId = number | undefined;

const root = (userId: UserId) => ['profile', userId] as const;

export const profileKeys = {
  account: (userId: UserId) => [...root(userId), 'account'] as const,
  student: (userId: UserId) => [...root(userId), 'student'] as const,
  teacher: (userId: UserId) => [...root(userId), 'teacher'] as const,
};