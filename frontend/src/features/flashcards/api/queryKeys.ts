type UserId = number | undefined;

// Every key starts with the user id, so one user's cache can never be shown to another.
const root = (userId: UserId) => ['flashcards', userId] as const;
const setKey = (userId: UserId, setId: number) => [...root(userId), 'set', setId] as const;

export const flashcardKeys = {
  list: (userId: UserId) => [...root(userId), 'sets'] as const,
  /** Prefix of the set detail and of its cards. */
  set: setKey,
  cards: (userId: UserId, setId: number) => [...setKey(userId, setId), 'cards'] as const,
  stats: (userId: UserId, setId: number) => [...root(userId), 'stats', setId] as const,
  /** Prefix of every set's stats. */
  allStats: (userId: UserId) => [...root(userId), 'stats'] as const,
  due: (userId: UserId) => [...root(userId), 'due'] as const,
  review: (userId: UserId, setId: number) => [...root(userId), 'review', setId] as const,
};