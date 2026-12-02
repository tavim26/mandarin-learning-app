type UserId = number | undefined;

const root = (userId: UserId) => ['chat', userId] as const;

export const chatKeys = {
  all: root,
  sessions: (userId: UserId) => [...root(userId), 'sessions'] as const,
  messages: (userId: UserId, sessionId: number) => [...root(userId), 'messages', sessionId] as const,
};