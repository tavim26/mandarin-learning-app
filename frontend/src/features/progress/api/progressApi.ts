import type { AxiosResponse } from 'axios';
import { apiClient } from '@/shared/api/client';
import type {
  ExerciseAttempt,
  LessonProgress,
  StudentSummary,
  SubmitAttemptRequest,
  UnitProgress,
} from '../model/types';

const BASE = '/api/progress';

const unwrap = <T>(response: AxiosResponse<T>): T => response.data;

export const progressApi = {
  listLessonProgress: (studentId: number) =>
    apiClient.get<LessonProgress[]>(`${BASE}/lessons/student/${studentId}`).then(unwrap),
  listInProgress: (studentId: number) =>
    apiClient.get<LessonProgress[]>(`${BASE}/lessons/student/${studentId}/in-progress`).then(unwrap),
  getUnitProgress: (unitId: number, studentId: number) =>
    apiClient.get<UnitProgress>(`${BASE}/units/${unitId}/student/${studentId}/progress`).then(unwrap),
  getSummary: (studentId: number) =>
    apiClient.get<StudentSummary>(`${BASE}/students/${studentId}/summary`).then(unwrap),
  submitAttempt: (request: SubmitAttemptRequest) =>
    apiClient.post<ExerciseAttempt>(`${BASE}/attempts`, request).then(unwrap),
};