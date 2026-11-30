import type { AxiosResponse } from 'axios';
import { apiClient } from '@/shared/api/client';
import type { CourseUnit, CourseUnitFull, Lesson, LessonMaterial } from '../model/types';

const BASE = '/api/content';

const unwrap = <T>(response: AxiosResponse<T>): T => response.data;

export const contentApi = {
  listUnits: () => apiClient.get<CourseUnit[]>(`${BASE}/units`).then(unwrap),
  getUnit: (unitId: number) => apiClient.get<CourseUnitFull>(`${BASE}/units/${unitId}/full`).then(unwrap),
  getLesson: (lessonId: number) => apiClient.get<Lesson>(`${BASE}/lessons/${lessonId}`).then(unwrap),
  listMaterials: (lessonId: number) =>
    apiClient.get<LessonMaterial[]>(`${BASE}/lessons/${lessonId}/materials`).then(unwrap),
};