import type { AxiosResponse } from 'axios';
import { apiClient } from '@/shared/api/client';
import type { ExerciseAttempt, LessonProgress, SubmitAttemptRequest, UnitProgress } from '../model/types';

const BASE = '/api/progress';

const unwrap = <T>(response: AxiosResponse<T>): T => response.data;

export const progressApi = {
  listLessonProgress: (studentId: number) =>
    apiClient.get<LessonProgress[]>(`${BASE}/lessons/student/${studentId}`).then(unwrap),
  getUnitProgress: (unitId: number, studentId: number) =>
    apiClient.get<UnitProgress>(`${BASE}/units/${unitId}/student/${studentId}/progress`).then(unwrap),
  submitAttempt: (request: SubmitAttemptRequest) =>
    apiClient.post<ExerciseAttempt>(`${BASE}/attempts`, request).then(unwrap),
};