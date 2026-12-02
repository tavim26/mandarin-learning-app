// src/features/teacher-content/model/stats.ts
import type { ExerciseType } from '@/features/content';
import type { CountDatum } from '@/shared/components/charts/CountBarChart';
import { EXERCISE_TYPE_META, EXERCISE_TYPES } from './exerciseTypes';
import type { TeacherStats, UnitStats } from './types';

const MAX_LABEL_LENGTH = 14;

const SHORT_TYPE_LABELS: Record<ExerciseType, string> = {
  MULTIPLE_CHOICE: 'Choice',
  TRANSLATION: 'Translation',
  FILL_BLANK: 'Blanks',
  MATCHING: 'Matching',
  ORDERING: 'Ordering',
};

function unitLabel(unit: UnitStats, index: number): string {
  const title =
    unit.title.length > MAX_LABEL_LENGTH ? `${unit.title.slice(0, MAX_LABEL_LENGTH - 1)}…` : unit.title;
  return `${index + 1}. ${title}`;
}

function byUnit(units: readonly UnitStats[], pick: (unit: UnitStats) => number): CountDatum[] {
  return units.map((unit, index) => ({ label: unitLabel(unit, index), name: unit.title, value: pick(unit) }));
}

export const xpByUnit = (units: readonly UnitStats[]) => byUnit(units, (unit) => unit.totalXp);

export const lessonsByUnit = (units: readonly UnitStats[]) => byUnit(units, (unit) => unit.lessonCount);

export function exercisesByType(stats: TeacherStats): CountDatum[] {
  return EXERCISE_TYPES.map((type) => ({
    label: SHORT_TYPE_LABELS[type],
    name: EXERCISE_TYPE_META[type].label,
    value: stats.exerciseTypes[type] ?? 0,
  }));
}