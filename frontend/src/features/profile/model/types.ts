// src/features/profile/model/types.ts
import type { Role } from '@/features/auth';

/** Mirrors UserDto from user-service. */
export interface Account {
  id: number;
  fullName: string;
  role: Role;
  banned: boolean;
  email: string;
}

/** Mirrors StudentDto from user-service. */
export interface StudentDetails {
  userId: number;
  nickname: string | null;
}

/** Mirrors TeacherDto from user-service. */
export interface TeacherDetails {
  userId: number;
  title: string | null;
}

/** Mirrors ChangePasswordRequest from user-service. */
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}