// src/features/admin-overview/model/content.ts
import type { CountDatum } from '@/shared/components/charts/CountBarChart';
import type { CourseUnit } from './types';

const MIN_HSK_LEVELS_SHOWN = 6;

/** Units per HSK level, plus a last column for units with no level. */
export function unitsByHskLevel(units: readonly CourseUnit[]): CountDatum[] {
  const highest = units.reduce((max, unit) => Math.max(max, unit.hskLevel ?? 0), MIN_HSK_LEVELS_SHOWN);
  const counts = new Array<number>(highest).fill(0);
  let unassigned = 0;

  for (const unit of units) {
    if (unit.hskLevel === null || unit.hskLevel < 1) {
      unassigned += 1;
    } else {
      counts[unit.hskLevel - 1] += 1;
    }
  }

  const data: CountDatum[] = counts.map((value, index) => ({ label: `HSK ${index + 1}`, value }));
  if (unassigned > 0) {
    data.push({ label: 'None', name: 'No HSK level', value: unassigned });
  }
  return data;
}