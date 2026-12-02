// src/features/profile/api/mutations.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession, useSignOutWithNotice, useUpdateSessionName } from '@/features/auth';
import type { Account, ChangePasswordRequest, StudentDetails, TeacherDetails } from '../model/types';
import { profileApi } from './profileApi';
import { profileKeys } from './queryKeys';

function requireUserId(userId: number | undefined): number {
  if (userId === undefined) {
    throw new Error('You are not signed in.');
  }
  return userId;
}


export function useUpdateName() {
  const queryClient = useQueryClient();
  const userId = useSession()?.userId;
  const updateSessionName = useUpdateSessionName();

  return useMutation({
    mutationFn: (newName: string) => profileApi.updateName(requireUserId(userId), newName),
    onSuccess: (account) => {
      queryClient.setQueryData<Account>(profileKeys.account(userId), account);
      updateSessionName(account.fullName);
    },
  });
}

export function useUpdateEmail() {
  const queryClient = useQueryClient();
  const userId = useSession()?.userId;

  return useMutation({
    mutationFn: (newEmail: string) => profileApi.updateEmail(requireUserId(userId), newEmail),
    onSuccess: (account) => {
      queryClient.setQueryData<Account>(profileKeys.account(userId), account);
    },
  });
}

export function useUpdateNickname() {
  const queryClient = useQueryClient();
  const userId = useSession()?.userId;

  return useMutation({
    mutationFn: (newNickname: string) => profileApi.updateNickname(requireUserId(userId), newNickname),
    onSuccess: (student) => {
      queryClient.setQueryData<StudentDetails>(profileKeys.student(userId), student);
    },
  });
}

export function useUpdateTitle() {
  const queryClient = useQueryClient();
  const userId = useSession()?.userId;

  return useMutation({
    mutationFn: (newTitle: string) => profileApi.updateTitle(requireUserId(userId), newTitle),
    onSuccess: (teacher) => {
      queryClient.setQueryData<TeacherDetails>(profileKeys.teacher(userId), teacher);
    },
  });
}


export function useChangePassword() {
  const userId = useSession()?.userId;
  const signOutWithNotice = useSignOutWithNotice();

  return useMutation({
    mutationFn: (request: ChangePasswordRequest) =>
      profileApi.changePassword(requireUserId(userId), request),
    onSuccess: () => signOutWithNotice('password-changed'),
  });
}