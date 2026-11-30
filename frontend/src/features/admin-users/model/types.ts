// src/features/admin-users/model/types.ts
import type { Role } from '@/features/auth';

/** Roles an admin can create and manage. Admin accounts are never listed, banned or deleted. */
export type ManagedRole = 'STUDENT' | 'TEACHER';

/** Mirrors StudentProfileDto from user-service (extra fields such as `role` are ignored). */
export interface StudentProfile {
  userId: number;
  fullName: string;
  nickname: string | null;
  email: string;
  banned: boolean;
}

/** Mirrors TeacherProfileDto from user-service. */
export interface TeacherProfile {
  userId: number;
  fullName: string;
  title: string | null;
  email: string;
  banned: boolean;
}

/** Mirrors UserDto from user-service. */
export interface UserSummary {
  id: number;
  fullName: string;
  role: Role;
  banned: boolean;
  email: string;
}

/** Mirrors CreateUserRequestDto from user-service. */
export interface CreateUserRequest {
  fullName: string;
  email: string;
  password: string;
  role: ManagedRole;
}

/** One row of the admin table: a student or a teacher, in a single shape. */
export interface ManagedUser {
  id: number;
  fullName: string;
  email: string;
  role: ManagedRole;
  banned: boolean;
  /** A student's nickname or a teacher's title. Null until the user sets one. */
  profile: string | null;
}

/** The fields an admin edit actually changes. Absent means "leave as is". */
export interface UserChanges {
  fullName?: string;
  email?: string;
  profile?: string;
}