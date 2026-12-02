// src/features/teacher-content/api/mutations.ts
import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import { ApiError } from '@/shared/api/apiError';
import { detectMaterialType } from '../model/materialForm';
import type { ExerciseRequest, LessonRequest, MaterialInput, UnitRequest } from '../model/types';
import { teacherContentKeys } from './queryKeys';
import { teacherContentApi } from './teacherContentApi';

function useInvalidation() {
  const queryClient = useQueryClient();
  const userId = useSession()?.userId;
  const invalidate = (queryKey: readonly unknown[]) => queryClient.invalidateQueries({ queryKey });

  return {
    units: () => invalidate(teacherContentKeys.units(userId)),
    unit: (unitId: number) => invalidate(teacherContentKeys.unit(userId, unitId)),
    lessons: (unitId: number) => invalidate(teacherContentKeys.lessons(userId, unitId)),
    lesson: (lessonId: number) => invalidate(teacherContentKeys.lesson(userId, lessonId)),
    materials: (lessonId: number) => invalidate(teacherContentKeys.materials(userId, lessonId)),
    /** Drops the cached data of a deleted unit so nothing refetches it (that would be a 404). */
    forgetUnit: (unitId: number) => {
      queryClient.removeQueries({ queryKey: teacherContentKeys.unit(userId, unitId) });
      queryClient.removeQueries({ queryKey: teacherContentKeys.lessons(userId, unitId) });
    },
    /** Same for a deleted lesson and the materials that went with it. */
    forgetLesson: (lessonId: number) => {
      queryClient.removeQueries({ queryKey: teacherContentKeys.lesson(userId, lessonId) });
      queryClient.removeQueries({ queryKey: teacherContentKeys.materials(userId, lessonId) });
    },
  };
}

export function useCreateUnit() {
  const invalidation = useInvalidation();
  return useMutation({
    mutationFn: (request: UnitRequest) => teacherContentApi.createUnit(request),
    onSuccess: () => invalidation.units(),
  });
}

export function useUpdateUnit() {
  const invalidation = useInvalidation();
  return useMutation({
    mutationFn: ({ unitId, request }: { unitId: number; request: UnitRequest }) =>
      teacherContentApi.updateUnit(unitId, request),
    onSuccess: (_updated, { unitId }) => Promise.all([invalidation.units(), invalidation.unit(unitId)]),
  });
}

export function useDeleteUnit() {
  const invalidation = useInvalidation();
  return useMutation({
    mutationFn: (unitId: number) => teacherContentApi.deleteUnit(unitId),
    onSuccess: (_result, unitId) => {
      invalidation.forgetUnit(unitId);
      return invalidation.units();
    },
  });
}

export function useCreateLesson() {
  const invalidation = useInvalidation();
  return useMutation({
    mutationFn: (request: LessonRequest) => teacherContentApi.createLesson(request),
    onSuccess: (_created, request) => invalidation.lessons(request.unitId),
  });
}

export function useUpdateLesson() {
  const invalidation = useInvalidation();
  return useMutation({
    mutationFn: ({ lessonId, request }: { lessonId: number; request: LessonRequest }) =>
      teacherContentApi.updateLesson(lessonId, request),
    onSuccess: (_updated, { lessonId, request }) =>
      Promise.all([invalidation.lessons(request.unitId), invalidation.lesson(lessonId)]),
  });
}

export function useDeleteLesson() {
  const invalidation = useInvalidation();
  return useMutation({
    mutationFn: ({ lessonId }: { lessonId: number; unitId: number }) => teacherContentApi.deleteLesson(lessonId),
    onSuccess: (_result, { lessonId, unitId }) => {
      invalidation.forgetLesson(lessonId);
      return invalidation.lessons(unitId);
    },
  });
}

export function useCreateExercise() {
  const invalidation = useInvalidation();
  return useMutation({
    mutationFn: (request: ExerciseRequest) => teacherContentApi.createExercise(request),
    onSuccess: (_created, request) => invalidation.lesson(request.lessonId),
  });
}

export function useUpdateExercise() {
  const invalidation = useInvalidation();
  return useMutation({
    mutationFn: ({ exerciseId, request }: { exerciseId: number; request: ExerciseRequest }) =>
      teacherContentApi.updateExercise(exerciseId, request),
    onSuccess: (_updated, { request }) => invalidation.lesson(request.lessonId),
  });
}

export function useDeleteExercise() {
  const invalidation = useInvalidation();
  return useMutation({
    mutationFn: ({ exerciseId }: { exerciseId: number; lessonId: number }) =>
      teacherContentApi.deleteExercise(exerciseId),
    onSuccess: (_result, { lessonId }) => invalidation.lesson(lessonId),
  });
}


interface AddMaterialVariables {
  input: MaterialInput;
  /** Called with 0-100 while a file is being uploaded. */
  onProgress?: (percent: number) => void;
}


export function useAddMaterial() {
  const invalidation = useInvalidation();
  const uploaded = useRef<{ file: File; url: string } | null>(null);

  return useMutation({
    mutationFn: async ({ input, onProgress }: AddMaterialVariables) => {
      if (input.kind === 'link') {
        return teacherContentApi.addMaterial({
          lessonId: input.lessonId,
          title: input.title,
          type: 'link',
          url: input.url,
        });
      }

      const type = detectMaterialType(input.file.name);
      if (type === null) {
        throw new ApiError('This file type is not allowed.', null);
      }

      const cached = uploaded.current;
      const url =
        cached !== null && cached.file === input.file
          ? cached.url
          : await teacherContentApi.uploadFile(input.file, onProgress);
      uploaded.current = { file: input.file, url };

      const material = await teacherContentApi.addMaterial({
        lessonId: input.lessonId,
        title: input.title,
        type,
        url,
      });
      uploaded.current = null;
      return material;
    },
    onSuccess: (_material, { input }) => invalidation.materials(input.lessonId),
  });
}

export function useDeleteMaterial() {
  const invalidation = useInvalidation();
  return useMutation({
    mutationFn: ({ materialId }: { materialId: number; lessonId: number }) =>
      teacherContentApi.deleteMaterial(materialId),
    onSuccess: (_result, { lessonId }) => invalidation.materials(lessonId),
  });
}