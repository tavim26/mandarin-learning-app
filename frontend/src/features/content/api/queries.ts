import { skipToken, useQuery } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import type { Lesson, LessonSummary } from '../model/types';
import { contentApi } from './contentApi';
import { contentKeys } from './queryKeys';

const toLessonSummary = (lesson: Lesson): LessonSummary => ({
  id: lesson.id,
  unitId: lesson.unitId,
  title: lesson.title,
  description: lesson.description,
  xpReward: lesson.xpReward,
  orderIndex: lesson.orderIndex,
});

export function useUnits() {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: contentKeys.units(userId),
    queryFn: userId === undefined ? skipToken : () => contentApi.listUnits(),
  });
}

export function useUnit(unitId: number) {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: contentKeys.unit(userId, unitId),
    queryFn: userId === undefined ? skipToken : () => contentApi.getUnit(unitId),
  });
}

/**
 * The lesson with its exercises. The server shuffles word banks and matching columns on every
 * request, so the response is never refetched while the lesson is open: a refetch would
 * reshuffle the tiles under the student's hands.
 */
export function useLesson(lessonId: number) {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: contentKeys.lesson(userId, lessonId),
    queryFn: userId === undefined ? skipToken : () => contentApi.getLesson(lessonId),
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}

export function useLessonSummary(lessonId: number) {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: contentKeys.lessonSummary(userId, lessonId),
    queryFn: userId === undefined ? skipToken : () => contentApi.getLesson(lessonId),
    select: toLessonSummary,
  });
}

export function useLessonMaterials(lessonId: number) {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: contentKeys.materials(userId, lessonId),
    queryFn: userId === undefined ? skipToken : () => contentApi.listMaterials(lessonId),
  });
}