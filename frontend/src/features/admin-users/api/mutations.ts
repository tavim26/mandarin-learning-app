// src/features/admin-users/api/mutations.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import type { CreateUserRequest, ManagedUser, UserChanges } from '../model/types';
import { adminUserKeys } from './queryKeys';
import { usersApi } from './usersApi';

function useInvalidateUsers() {
  const queryClient = useQueryClient();
  const userId = useSession()?.userId;
  return () => queryClient.invalidateQueries({ queryKey: adminUserKeys.all(userId) });
}

export function useCreateUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (request: CreateUserRequest) => usersApi.createUser(request),
    onSuccess: invalidate,
  });
}


export function useUpdateUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: async ({ user, changes }: { user: ManagedUser; changes: UserChanges }) => {
      if (changes.fullName !== undefined) {
        await usersApi.updateName(user.id, changes.fullName);
      }
      if (changes.email !== undefined) {
        await usersApi.updateEmail(user.id, changes.email);
      }
      if (changes.profile !== undefined) {
        if (user.role === 'STUDENT') {
          await usersApi.updateNickname(user.id, changes.profile);
        } else {
          await usersApi.updateTitle(user.id, changes.profile);
        }
      }
    },
    onSettled: invalidate,
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: ({ userId, newPassword }: { userId: number; newPassword: string }) =>
      usersApi.resetPassword(userId, newPassword),
  });
}

/** Bans an active user or lifts the ban of a banned one, based on the state the admin confirmed. */
export function useToggleBan() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (user: ManagedUser) => (user.banned ? usersApi.unban(user.id) : usersApi.ban(user.id)),
    onSettled: invalidate,
  });
}

export function useDeleteUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (userId: number) => usersApi.deleteUser(userId),
    onSettled: invalidate,
  });
}