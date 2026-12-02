// src/features/admin-users/model/users.ts
import type { ManagedRole, ManagedUser, StudentProfile, TeacherProfile } from './types';

export const ROLE_LABEL: Record<ManagedRole, string> = {
  STUDENT: 'Student',
  TEACHER: 'Teacher',
};

/** What the role-specific profile field is called in the UI. */
export const PROFILE_LABEL: Record<ManagedRole, string> = {
  STUDENT: 'Nickname',
  TEACHER: 'Title',
};

export function fromStudent(student: StudentProfile): ManagedUser {
  return {
    id: student.userId,
    fullName: student.fullName,
    email: student.email,
    role: 'STUDENT',
    banned: student.banned,
    profile: student.nickname ?? null,
  };
}

export function fromTeacher(teacher: TeacherProfile): ManagedUser {
  return {
    id: teacher.userId,
    fullName: teacher.fullName,
    email: teacher.email,
    role: 'TEACHER',
    banned: teacher.banned,
    profile: teacher.title ?? null,
  };
}

export function mergeUsers(students: readonly ManagedUser[], teachers: readonly ManagedUser[]): ManagedUser[] {
  return [...students, ...teachers].sort((a, b) => b.id - a.id);
}