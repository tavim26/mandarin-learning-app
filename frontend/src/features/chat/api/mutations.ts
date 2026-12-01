import { useMutation, useQueryClient, type QueryClient, type QueryKey } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import { ApiError, toApiError } from '@/shared/api/apiError';
import { appendToLastPage, flattenPages, type MessagesData } from '../model/messages';
import type { ChatSession, CreateSessionRequest } from '../model/types';
import { chatApi } from './chatApi';
import { chatKeys } from './queryKeys';


export class SendFailedError extends ApiError {
  readonly persisted: boolean;

  constructor(cause: ApiError, persisted: boolean) {
    super(cause.message, cause.status, { ...cause.fieldErrors });
    this.name = 'SendFailedError';
    this.persisted = persisted;
  }
}

function wasStored(queryClient: QueryClient, key: QueryKey, content: string): boolean {
  const data = queryClient.getQueryData<MessagesData>(key);
  if (!data) {
    return false;
  }
  return flattenPages(data.pages)
    .slice(-2)
    .some((message) => message.sender === 'STUDENT' && message.content === content);
}

function useSessionsKey() {
  const userId = useSession()?.userId;
  return { userId, sessionsKey: chatKeys.sessions(userId) };
}

export function useCreateSession() {
  const queryClient = useQueryClient();
  const { sessionsKey } = useSessionsKey();
  return useMutation({
    mutationFn: (request: CreateSessionRequest) => chatApi.createSession(request),
    onSuccess: (session) => {
      queryClient.setQueryData<ChatSession[]>(sessionsKey, (old) => (old ? [session, ...old] : old));
      void queryClient.invalidateQueries({ queryKey: sessionsKey });
    },
  });
}

export function useRenameSession() {
  const queryClient = useQueryClient();
  const { sessionsKey } = useSessionsKey();
  return useMutation({
    mutationFn: ({ sessionId, title }: { sessionId: number; title: string }) =>
      chatApi.renameSession(sessionId, title),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sessionsKey }),
  });
}

export function useEndSession() {
  const queryClient = useQueryClient();
  const { sessionsKey } = useSessionsKey();
  return useMutation({
    mutationFn: (sessionId: number) => chatApi.endSession(sessionId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sessionsKey }),
  });
}

export function useDeleteSession() {
  const queryClient = useQueryClient();
  const { sessionsKey } = useSessionsKey();
  return useMutation({
    mutationFn: (sessionId: number) => chatApi.deleteSession(sessionId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sessionsKey }),
  });
}

export function useSendMessage(sessionId: number) {
  const queryClient = useQueryClient();
  const { userId, sessionsKey } = useSessionsKey();
  const messagesKey = chatKeys.messages(userId, sessionId);

  return useMutation({
    mutationFn: async (content: string) => {
      try {
        return await chatApi.sendMessage(sessionId, content);
      } catch (error) {
        const apiError = toApiError(error);
        void queryClient.invalidateQueries({ queryKey: sessionsKey });
        await queryClient.resetQueries({ queryKey: messagesKey });
        throw new SendFailedError(apiError, wasStored(queryClient, messagesKey, content));
      }
    },

    onSuccess: ({ userMessage, aiMessage }) => {
      queryClient.setQueryData<MessagesData>(messagesKey, (old) =>
        old ? appendToLastPage(old, [userMessage, aiMessage]) : old,
      );
      void queryClient.invalidateQueries({ queryKey: sessionsKey });
    },
  });
}