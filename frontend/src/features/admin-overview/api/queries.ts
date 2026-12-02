// src/features/admin-overview/api/queries.ts
import { useMemo } from 'react';
import { skipToken, useQuery } from '@tanstack/react-query';
import { useManagedUsers } from '@/features/admin-users';
import { useSession } from '@/features/auth';
import { toLoadable, type Loadable } from '@/shared/api/loadable';
import { buildLearnerStats, type LearnerStats } from '../model/learners';
import type { CourseUnit } from '../model/types';
import { overviewApi } from './overviewApi';
import { overviewKeys } from './queryKeys';


export function useLearnerStats(): Loadable<LearnerStats> {
  const userId = useSession()?.userId;
  const accounts = useManagedUsers();
  const progress = useQuery({
    queryKey: overviewKeys.progress(userId),
    queryFn: userId === undefined ? skipToken : overviewApi.listStudentProgress,
  });

  const stats = useMemo(
    () => (accounts.users && progress.data ? buildLearnerStats(accounts.users, progress.data) : undefined),
    [accounts.users, progress.data],
  );

  if (stats) {
    return { status: 'success', data: stats };
  }
  const error = accounts.error ?? (progress.data === undefined ? progress.error : null);
  if (error) {
    return {
      status: 'error',
      error,
      retry: () => {
        accounts.refetch();
        void progress.refetch();
      },
    };
  }
  return { status: 'pending' };
}

export function useCourseUnits(): Loadable<CourseUnit[]> {
  const userId = useSession()?.userId;
  const units = useQuery({
    queryKey: overviewKeys.units(userId),
    queryFn: userId === undefined ? skipToken : overviewApi.listUnits,
  });
  return toLoadable(units);
}