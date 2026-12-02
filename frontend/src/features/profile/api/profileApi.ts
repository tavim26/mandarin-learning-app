// src/features/profile/api/profileApi.ts
import type { AxiosResponse } from 'axios';
import { apiClient } from '@/shared/api/client';
import type { Account, ChangePasswordRequest, StudentDetails, TeacherDetails } from '../model/types';

const BASE = '/api/users';

const unwrap = <T>(response: AxiosResponse<T>): T => response.data;
const done = (): void => undefined;

export const profileApi = {
  getAccount: () => apiClient.get<Account>(`${BASE}/me`).then(unwrap),
  getStudent: (userId: number) => apiClient.get<StudentDetails>(`${BASE}/students/${userId}`).then(unwrap),
  getTeacher: (userId: number) => apiClient.get<TeacherDetails>(`${BASE}/teachers/${userId}`).then(unwrap),

  // Admin only: the gateway rejects this for students and teachers.
  updateName: (userId: number, newName: string) =>
    apiClient.put<Account>(`${BASE}/${userId}/name`, null, { params: { newName } }).then(unwrap),
  updateEmail: (userId: number, newEmail: string) =>
    apiClient.put<Account>(`${BASE}/${userId}/email`, null, { params: { newEmail } }).then(unwrap),
  updateNickname: (userId: number, newNickname: string) =>
    apiClient
      .put<StudentDetails>(`${BASE}/students/${userId}/nickname`, null, { params: { newNickname } })
      .then(unwrap),
  updateTitle: (userId: number, newTitle: string) =>
    apiClient.put<TeacherDetails>(`${BASE}/teachers/${userId}/title`, null, { params: { newTitle } }).then(unwrap),

  // Both passwords travel in the JSON body, never in the URL.
  changePassword: (userId: number, request: ChangePasswordRequest) =>
    apiClient.put(`${BASE}/${userId}/password`, request).then(done),
};