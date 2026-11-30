// src/features/admin-users/api/usersApi.ts
import type { AxiosResponse } from 'axios';
import { apiClient } from '@/shared/api/client';
import type { CreateUserRequest, StudentProfile, TeacherProfile, UserSummary } from '../model/types';

const BASE = '/api/users';

const unwrap = <T>(response: AxiosResponse<T>): T => response.data;
const done = (): void => undefined;

export const usersApi = {
  listStudents: () => apiClient.get<StudentProfile[]>(`${BASE}/students`).then(unwrap),
  listTeachers: () => apiClient.get<TeacherProfile[]>(`${BASE}/teachers`).then(unwrap),

  createUser: (request: CreateUserRequest) => apiClient.post<UserSummary>(BASE, request).then(unwrap),

  updateName: (userId: number, newName: string) =>
    apiClient.put<UserSummary>(`${BASE}/${userId}/name`, null, { params: { newName } }).then(unwrap),
  updateEmail: (userId: number, newEmail: string) =>
    apiClient.put<UserSummary>(`${BASE}/${userId}/email`, null, { params: { newEmail } }).then(unwrap),
  updateNickname: (userId: number, newNickname: string) =>
    apiClient.put(`${BASE}/students/${userId}/nickname`, null, { params: { newNickname } }).then(done),
  updateTitle: (userId: number, newTitle: string) =>
    apiClient.put(`${BASE}/teachers/${userId}/title`, null, { params: { newTitle } }).then(done),

  // The password travels in the JSON body, never in the URL.
  resetPassword: (userId: number, newPassword: string) =>
    apiClient.put(`${BASE}/${userId}/password/reset`, { newPassword }).then(done),

  ban: (userId: number) => apiClient.put(`${BASE}/${userId}/ban`).then(done),
  unban: (userId: number) => apiClient.put(`${BASE}/${userId}/unban`).then(done),
  deleteUser: (userId: number) => apiClient.delete(`${BASE}/${userId}`).then(done),
};