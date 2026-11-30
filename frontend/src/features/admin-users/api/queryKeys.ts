// src/features/admin-users/api/queryKeys.ts
type UserId = number | undefined;

const root = (userId: UserId) => ['admin-users', userId] as const;

export const adminUserKeys = {
  /** Prefix of every admin-users query. */
  all: root,
  students: (userId: UserId) => [...root(userId), 'students'] as const,
  teachers: (userId: UserId) => [...root(userId), 'teachers'] as const,
};