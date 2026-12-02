// src/features/admin-overview/api/overviewApi.ts
import type { AxiosResponse } from 'axios';
import { apiClient } from '@/shared/api/client';
import type { CourseUnit, StudentReplica } from '../model/types';

const unwrap = <T>(response: AxiosResponse<T>): T => response.data;

export const overviewApi = {
  listStudentProgress: () => apiClient.get<StudentReplica[]>('/api/progress/students/admin/all').then(unwrap),
  // TODO: move to the content feature once it exists (units for students and teachers need it too).
  listUnits: () => apiClient.get<CourseUnit[]>('/api/content/units').then(unwrap),
};