type UserId = number | undefined;

const root = (userId: UserId) => ['analysis', userId] as const;

export const analysisKeys = {
  all: root,
  stats: (userId: UserId) => [...root(userId), 'stats'] as const,
};