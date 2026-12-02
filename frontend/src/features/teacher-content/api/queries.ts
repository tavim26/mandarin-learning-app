// src/features/teacher-content/api/queries.ts
import { skipToken, useQuery } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import { teacherContentKeys } from './queryKeys';
import { teacherContentApi } from './teacherContentApi';
import { toLoadable, type Loadable } from '@/shared/api/loadable';
import type { TeacherStats } from '../model/types';

export function useTeacherUnits() {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: teacherContentKeys.units(userId),
    queryFn: userId === undefined ? skipToken : () => teacherContentApi.listUnits(userId),
  });
}

export function useTeacherUnit(unitId: number) {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: teacherContentKeys.unit(userId, unitId),
    queryFn: userId === undefined ? skipToken : () => teacherContentApi.getUnit(unitId),
  });
}

export function useUnitLessons(unitId: number) {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: teacherContentKeys.lessons(userId, unitId),
    queryFn: userId === undefined ? skipToken : () => teacherContentApi.listLessons(unitId),
  });
}


export function useTeacherLesson(lessonId: number) {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: teacherContentKeys.lesson(userId, lessonId),
    queryFn: userId === undefined ? skipToken : () => teacherContentApi.getLesson(lessonId),
  });
}

export function useTeacherMaterials(lessonId: number) {
  const userId = useSession()?.userId;
  return useQuery({
    queryKey: teacherContentKeys.materials(userId, lessonId),
    queryFn: userId === undefined ? skipToken : () => teacherContentApi.listMaterials(lessonId),
  });
}

export function useTeacherStats(): Loadable<TeacherStats> {
  const userId = useSession()?.userId;
  const query = useQuery({
    queryKey: teacherContentKeys.stats(userId),
    queryFn: userId === undefined ? skipToken : () => teacherContentApi.getStats(),
  });
  return toLoadable(query);
}