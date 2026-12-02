import type { HistoryQuery } from '../model/types';

type UserId = number | undefined;

const root = (userId: UserId) => ['analysis', userId] as const;

export const analysisKeys = {
  all: root,
  stats: (userId: UserId) => [...root(userId), 'stats'] as const,
  /** Prefix of every history page, whatever its filters. */
  lists: (userId: UserId) => [...root(userId), 'list'] as const,
  list: (userId: UserId, query: HistoryQuery) => [...root(userId), 'list', query] as const,
  detail: (userId: UserId, analysisId: number) => [...root(userId), 'detail', analysisId] as const,
  preview: (userId: UserId, text: string) => [...root(userId), 'preview', text] as const,
};