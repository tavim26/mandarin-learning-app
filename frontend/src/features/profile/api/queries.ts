// src/features/profile/api/queries.ts
import { skipToken, useQuery } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import { toLoadable, type Loadable } from '@/shared/api/loadable';
import type { Account, StudentDetails, TeacherDetails } from '../model/types';
import { profileApi } from './profileApi';
import { profileKeys } from './queryKeys';

export function useAccount(): Loadable<Account> {
  const userId = useSession()?.userId;
  const account = useQuery({
    queryKey: profileKeys.account(userId),
    queryFn: userId === undefined ? skipToken : profileApi.getAccount,
  });
  return toLoadable(account);
}

export function useStudentDetails(): Loadable<StudentDetails> {
  const userId = useSession()?.userId;
  const student = useQuery({
    queryKey: profileKeys.student(userId),
    queryFn: userId === undefined ? skipToken : () => profileApi.getStudent(userId),
  });
  return toLoadable(student);
}

export function useTeacherDetails(): Loadable<TeacherDetails> {
  const userId = useSession()?.userId;
  const teacher = useQuery({
    queryKey: profileKeys.teacher(userId),
    queryFn: userId === undefined ? skipToken : () => profileApi.getTeacher(userId),
  });
  return toLoadable(teacher);
}