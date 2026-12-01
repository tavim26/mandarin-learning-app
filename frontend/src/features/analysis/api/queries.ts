import { skipToken, useQuery } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import { analysisApi } from './analysisApi';
import { analysisKeys } from './queryKeys';

export function useStudentStats() {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: analysisKeys.stats(userId),
    queryFn: userId === undefined ? skipToken : () => analysisApi.getStudentStats(userId),
  });
}