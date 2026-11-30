import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import { progressApi } from './progressApi';
import { progressKeys } from './queryKeys';

export function useSubmitAttempt() {
  const queryClient = useQueryClient();
  const userId = useSession()?.userId;

  return useMutation({
    mutationFn: progressApi.submitAttempt,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: progressKeys.all(userId) }),
  });
}