// src/features/teacher-content/model/schemas.ts
import { z } from 'zod';
import type { CourseUnit, LessonSummary } from '@/features/content';
import type { LessonRequest, UnitRequest } from './types';

// These rules mirror the Bean Validation constraints of CourseUnitRequest and LessonRequest in content-service.

export const NO_HSK_LEVEL = 'none';
export const HSK_VALUES = ['1', '2', '3', '4', '5', '6'] as const;

const MAX_ORDER_INDEX = 9999;
const MAX_XP_REWARD = 1000;


const wholeNumber = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .regex(/^\d+$/, `${label} must be a whole number, 0 or more.`)
    .refine((value) => Number(value) <= max, `${label} must not exceed ${max}.`);

const titleSchema = z.string().trim().min(1, 'Title is required.').max(255, 'Title must not exceed 255 characters.');
const descriptionSchema = z.string().trim().max(5000, 'Description must not exceed 5000 characters.');
const orderIndexSchema = wholeNumber('Position', MAX_ORDER_INDEX);

export const unitSchema = z.object({
  title: titleSchema,
  description: descriptionSchema,
  hskLevel: z.enum([NO_HSK_LEVEL, ...HSK_VALUES], 'Choose an HSK level.'),
  orderIndex: orderIndexSchema,
});

export const lessonSchema = z.object({
  title: titleSchema,
  description: descriptionSchema,
  xpReward: wholeNumber('XP reward', MAX_XP_REWARD),
  orderIndex: orderIndexSchema,
});

export type UnitFormValues = z.infer<typeof unitSchema>;
export type LessonFormValues = z.infer<typeof lessonSchema>;

function toHskValue(level: number | null): UnitFormValues['hskLevel'] {
  return HSK_VALUES.find((value) => Number(value) === level) ?? NO_HSK_LEVEL;
}

export function unitDefaults(unit: CourseUnit | null, nextPosition: number): UnitFormValues {
  return {
    title: unit?.title ?? '',
    description: unit?.description ?? '',
    hskLevel: toHskValue(unit?.hskLevel ?? null),
    orderIndex: String(unit?.orderIndex ?? nextPosition),
  };
}

export function lessonDefaults(lesson: LessonSummary | null, nextPosition: number): LessonFormValues {
  return {
    title: lesson?.title ?? '',
    description: lesson?.description ?? '',
    xpReward: String(lesson?.xpReward ?? 10),
    orderIndex: String(lesson?.orderIndex ?? nextPosition),
  };
}

export function toUnitRequest(values: UnitFormValues): UnitRequest {
  return {
    title: values.title,
    description: values.description || undefined,
    hskLevel: values.hskLevel === NO_HSK_LEVEL ? undefined : Number(values.hskLevel),
    orderIndex: Number(values.orderIndex),
  };
}

export function toLessonRequest(unitId: number, values: LessonFormValues): LessonRequest {
  return {
    unitId,
    title: values.title,
    description: values.description || undefined,
    xpReward: Number(values.xpReward),
    orderIndex: Number(values.orderIndex),
  };
}