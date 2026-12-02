import { queryOptions, skipToken, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import { flattenPages } from '../model/messages';
import { chatApi } from './chatApi';
import { chatKeys } from './queryKeys';

const LATEST = -1;

function sessionsOptions(userId: number | undefined) {
  return queryOptions({
    queryKey: chatKeys.sessions(userId),
    queryFn: userId === undefined ? skipToken : () => chatApi.listSessions(),
  });
}

export function useChatSessions() {
  const userId = useSession()?.userId;
  return useQuery(sessionsOptions(userId));
}


export function useChatSession(sessionId: number) {
  const userId = useSession()?.userId;
  return useQuery({
    ...sessionsOptions(userId),
    select: (sessions) => sessions.find((session) => session.id === sessionId) ?? null,
  });
}

export function useChatMessages(sessionId: number) {
  const userId = useSession()?.userId;
  return useInfiniteQuery({
    queryKey: chatKeys.messages(userId, sessionId),
    queryFn:
      userId === undefined
        ? skipToken
        : ({ pageParam }) =>
            pageParam === LATEST
              ? chatApi.fetchLatestMessages(sessionId)
              : chatApi.fetchMessagesPage(sessionId, pageParam),
    initialPageParam: LATEST,
    getPreviousPageParam: (firstPage) => (firstPage.page > 0 ? firstPage.page - 1 : undefined),
    getNextPageParam: () => undefined,
    select: (data) => flattenPages(data.pages),
    staleTime: Infinity,
    gcTime: 5 * 60_000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}