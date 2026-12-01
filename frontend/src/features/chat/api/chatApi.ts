import type { AxiosResponse } from 'axios';
import { apiClient } from '@/shared/api/client';
import { MESSAGES_PAGE_SIZE, MIN_INITIAL_MESSAGES, SEND_TIMEOUT_MS } from '../model/limits';
import type {
  ChatMessage,
  ChatSession,
  CreateSessionRequest,
  MessagesPage,
  SendMessageResult,
} from '../model/types';

const BASE = '/api/chatbot';

const unwrap = <T>(response: AxiosResponse<T>): T => response.data;
const done = (): void => undefined;

interface PagedDto<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

async function fetchPaged(sessionId: number, page: number): Promise<PagedDto<ChatMessage>> {
  const response = await apiClient.get<PagedDto<ChatMessage>>(`${BASE}/sessions/${sessionId}/messages/paged`, {
    params: { page, size: MESSAGES_PAGE_SIZE },
  });
  return response.data;
}

export const chatApi = {
  listSessions: () => apiClient.get<ChatSession[]>(`${BASE}/sessions`).then(unwrap),

  createSession: (request: CreateSessionRequest) =>
    apiClient.post<ChatSession>(`${BASE}/sessions`, request).then(unwrap),

  renameSession: (sessionId: number, title: string) =>
    apiClient.patch(`${BASE}/sessions/${sessionId}/rename`, null, { params: { newTitle: title } }).then(done),

  endSession: (sessionId: number) => apiClient.patch(`${BASE}/sessions/${sessionId}/end`).then(done),

  deleteSession: (sessionId: number) => apiClient.delete(`${BASE}/sessions/${sessionId}`).then(done),

  async fetchMessagesPage(sessionId: number, page: number): Promise<MessagesPage> {
    const result = await fetchPaged(sessionId, page);
    return { messages: result.content, page };
  },

  
  async fetchLatestMessages(sessionId: number): Promise<MessagesPage> {
    const first = await fetchPaged(sessionId, 0);
    const lastIndex = first.totalPages - 1;
    if (lastIndex <= 0) {
      return { messages: first.content, page: 0 };
    }

    const last = await fetchPaged(sessionId, lastIndex);
    if (last.content.length >= MIN_INITIAL_MESSAGES) {
      return { messages: last.content, page: lastIndex };
    }

    const earlierIndex = lastIndex - 1;
    const earlier = earlierIndex === 0 ? first : await fetchPaged(sessionId, earlierIndex);
    return { messages: [...earlier.content, ...last.content], page: earlierIndex };
  },

  sendMessage: (sessionId: number, content: string) =>
    apiClient
      .post<SendMessageResult>(`${BASE}/sessions/${sessionId}/messages`, { content }, { timeout: SEND_TIMEOUT_MS })
      .then(unwrap),
};