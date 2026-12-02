import { skipToken, useQuery } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import type { LessonProgress } from '../model/types';
import { progressApi } from './progressApi';
import { progressKeys } from './queryKeys';

const indexByLesson = (records: LessonProgress[]): ReadonlyMap<number, LessonProgress> =>
  new Map(records.map((record) => [record.lessonId, record] as const));

export function useLessonProgressMap() {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: progressKeys.lessons(userId),
    queryFn: userId === undefined ? skipToken : () => progressApi.listLessonProgress(userId),
    select: indexByLesson,
  });
}

export function useInProgressLessons() {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: progressKeys.inProgress(userId),
    queryFn: userId === undefined ? skipToken : () => progressApi.listInProgress(userId),
  });
}

export function useUnitProgress(unitId: number) {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: progressKeys.unit(userId, unitId),
    queryFn: userId === undefined ? skipToken : () => progressApi.getUnitProgress(unitId, userId),
  });
}

export function useStudentSummary() {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: progressKeys.summary(userId),
    queryFn: userId === undefined ? skipToken : () => progressApi.getSummary(userId),
  });
}