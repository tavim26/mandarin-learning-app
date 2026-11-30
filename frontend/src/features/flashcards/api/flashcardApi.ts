import type { AxiosResponse } from 'axios';
import { apiClient } from '@/shared/api/client';
import type {
  CardPayload,
  CreateCardRequest,
  Flashcard,
  FlashcardProgress,
  FlashcardSet,
  ReviewRequest,
  ReviewResult,
  SetPayload,
  SetStats,
  TotalDue,
} from '../model/types';

const BASE = '/api/flashcards';

const unwrap = <T>(response: AxiosResponse<T>): T => response.data;
const done = (): void => undefined;

export const flashcardApi = {
  listSets: (studentId: number) => apiClient.get<FlashcardSet[]>(`${BASE}/sets/student/${studentId}`).then(unwrap),
  getSet: (setId: number) => apiClient.get<FlashcardSet>(`${BASE}/sets/${setId}`).then(unwrap),
  createSet: (payload: SetPayload) => apiClient.post<FlashcardSet>(`${BASE}/sets`, payload).then(unwrap),
  updateSet: (setId: number, payload: SetPayload) =>
    apiClient.put<FlashcardSet>(`${BASE}/sets/${setId}`, payload).then(unwrap),
  deleteSet: (setId: number) => apiClient.delete(`${BASE}/sets/${setId}`).then(done),
  getSetStats: (setId: number) => apiClient.get<SetStats>(`${BASE}/sets/${setId}/stats`).then(unwrap),

  listCards: (setId: number) => apiClient.get<Flashcard[]>(`${BASE}/sets/${setId}/cards`).then(unwrap),
  createCard: (request: CreateCardRequest) => apiClient.post<Flashcard>(`${BASE}/cards`, request).then(unwrap),
  updateCard: (flashcardId: number, payload: CardPayload) =>
    apiClient.put<Flashcard>(`${BASE}/cards/${flashcardId}`, payload).then(unwrap),
  deleteCard: (flashcardId: number) => apiClient.delete(`${BASE}/cards/${flashcardId}`).then(done),

  submitReview: (request: ReviewRequest) => apiClient.post<ReviewResult>(`${BASE}/reviews`, request).then(unwrap),
  getDue: (studentId: number, setId: number) =>
    apiClient.get<FlashcardProgress[]>(`${BASE}/reviews/due/${studentId}`, { params: { setId } }).then(unwrap),
  getTotalDue: () => apiClient.get<TotalDue>(`${BASE}/reviews/due/all`).then(unwrap),
};