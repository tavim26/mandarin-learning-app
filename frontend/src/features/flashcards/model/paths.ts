export const flashcardPaths = {
  list: '/student/flashcards',
  set: (setId: number) => `/student/flashcards/${setId}`,
  review: (setId: number) => `/student/flashcards/${setId}/review`,
} as const;