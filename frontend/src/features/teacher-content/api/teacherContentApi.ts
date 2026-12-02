// src/features/teacher-content/api/teacherContentApi.ts
import type { AxiosResponse } from 'axios';
import type { CourseUnit, LessonMaterial, LessonSummary } from '@/features/content';
import { ApiError } from '@/shared/api/apiError';
import { apiClient } from '@/shared/api/client';
import type {
  AuthoredExercise,
  ExerciseRequest,
  LessonRequest,
  MaterialRequest,
  TeacherLesson,
  TeacherStats,
  UnitRequest,
} from '../model/types';

const BASE = '/api/content';

/** A 50 MB file on a slow connection needs far more than the default 30 seconds. */
const UPLOAD_TIMEOUT_MS = 5 * 60 * 1000;

const unwrap = <T>(response: AxiosResponse<T>): T => response.data;
const done = (): void => undefined;

export const teacherContentApi = {
  listUnits: (teacherId: number) => apiClient.get<CourseUnit[]>(`${BASE}/units/teacher/${teacherId}`).then(unwrap),
  getUnit: (unitId: number) => apiClient.get<CourseUnit>(`${BASE}/units/${unitId}`).then(unwrap),
  createUnit: (request: UnitRequest) => apiClient.post<CourseUnit>(`${BASE}/units`, request).then(unwrap),
  updateUnit: (unitId: number, request: UnitRequest) =>
    apiClient.put<CourseUnit>(`${BASE}/units/${unitId}`, request).then(unwrap),
  deleteUnit: (unitId: number) => apiClient.delete(`${BASE}/units/${unitId}`).then(done),

  listLessons: (unitId: number) => apiClient.get<LessonSummary[]>(`${BASE}/units/${unitId}/lessons`).then(unwrap),
  /** For a teacher the response includes the exercises with their answers. */
  getLesson: (lessonId: number) => apiClient.get<TeacherLesson>(`${BASE}/lessons/${lessonId}`).then(unwrap),
  createLesson: (request: LessonRequest) => apiClient.post<LessonSummary>(`${BASE}/lessons`, request).then(unwrap),
  updateLesson: (lessonId: number, request: LessonRequest) =>
    apiClient.put<LessonSummary>(`${BASE}/lessons/${lessonId}`, request).then(unwrap),
  deleteLesson: (lessonId: number) => apiClient.delete(`${BASE}/lessons/${lessonId}`).then(done),

  createExercise: (request: ExerciseRequest) =>
    apiClient.post<AuthoredExercise>(`${BASE}/exercises`, request).then(unwrap),
  updateExercise: (exerciseId: number, request: ExerciseRequest) =>
    apiClient.put<AuthoredExercise>(`${BASE}/exercises/${exerciseId}`, request).then(unwrap),
  deleteExercise: (exerciseId: number) => apiClient.delete(`${BASE}/exercises/${exerciseId}`).then(done),

  listMaterials: (lessonId: number) =>
    apiClient.get<LessonMaterial[]>(`${BASE}/lessons/${lessonId}/materials`).then(unwrap),
  addMaterial: (request: MaterialRequest) =>
    apiClient.post<LessonMaterial>(`${BASE}/materials`, request).then(unwrap),
  deleteMaterial: (materialId: number) => apiClient.delete(`${BASE}/materials/${materialId}`).then(done),

  uploadFile: async (file: File, onProgress?: (percent: number) => void): Promise<string> => {
    const body = new FormData();
    body.append('file', file);

    const url = await apiClient
      .post<string>(`${BASE}/materials/upload`, body, {
        timeout: UPLOAD_TIMEOUT_MS,
        responseType: 'text',
        onUploadProgress: (event) => {
          if (event.total) {
            onProgress?.(Math.round((event.loaded / event.total) * 100));
          }
        },
      })
      .then(unwrap);

    if (typeof url !== 'string' || url.trim().length === 0) {
      throw new ApiError('The server did not return the address of the uploaded file.', null);
    }
    return url.trim();
  },

    getStats: () => apiClient.get<TeacherStats>(`${BASE}/teacher/stats`).then(unwrap),
};