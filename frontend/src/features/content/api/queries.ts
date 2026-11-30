import { skipToken, useQuery } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import { contentApi } from './contentApi';
import { contentKeys } from './queryKeys';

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

export function useLessonMaterials(lessonId: number) {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: contentKeys.materials(userId, lessonId),
    queryFn: userId === undefined ? skipToken : () => contentApi.listMaterials(lessonId),
  });
}