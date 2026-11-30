// src/features/admin-users/api/queries.ts
import { useMemo } from 'react';
import { skipToken, useQuery } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import { fromStudent, fromTeacher, mergeUsers } from '../model/users';
import type { StudentProfile, TeacherProfile } from '../model/types';
import { adminUserKeys } from './queryKeys';
import { usersApi } from './usersApi';

const selectStudents = (students: StudentProfile[]) => students.map(fromStudent);
const selectTeachers = (teachers: TeacherProfile[]) => teachers.map(fromTeacher);


export function useManagedUsers() {
  const userId = useSession()?.userId;

  const students = useQuery({
    queryKey: adminUserKeys.students(userId),
    queryFn: userId === undefined ? skipToken : usersApi.listStudents,
    select: selectStudents,
  });
  const teachers = useQuery({
    queryKey: adminUserKeys.teachers(userId),
    queryFn: userId === undefined ? skipToken : usersApi.listTeachers,
    select: selectTeachers,
  });

  const users = useMemo(
    () => (students.data && teachers.data ? mergeUsers(students.data, teachers.data) : undefined),
    [students.data, teachers.data],
  );
  const error = users === undefined ? (students.error ?? teachers.error) : null;

  const refetch = () => {
    void students.refetch();
    void teachers.refetch();
  };

  return { users, error, refetch };
}