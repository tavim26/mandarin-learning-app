export const chatPaths = {
  root: '/chat',
  session: (sessionId: number) => `/chat/${sessionId}`,
} as const;