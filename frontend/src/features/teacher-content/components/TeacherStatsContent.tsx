// src/features/teacher-content/components/TeacherStatsContent.tsx
import { useMemo } from 'react';
import { ChartColumn } from 'lucide-react';
import { Link } from 'react-router';
import { CountBarChart } from '@/shared/components/charts/CountBarChart';
import { EmptyState } from '@/shared/components/EmptyState';
import { StatGrid, StatTile } from '@/shared/components/StatTile';
import { formatNumber } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { exercisesByType, lessonsByUnit, xpByUnit } from '../model/stats';
import { teacherPaths } from '../model/paths';
import type { TeacherStats } from '../model/types';
import { UnitStatsTable } from './UnitStatsTable';

export function TeacherStatsContent({ stats }: { stats: TeacherStats }) {
  const xp = useMemo(() => xpByUnit(stats.units), [stats.units]);
  const lessons = useMemo(() => lessonsByUnit(stats.units), [stats.units]);
  const types = useMemo(() => exercisesByType(stats), [stats]);

  if (stats.totalUnits === 0) {
    return (
      <EmptyState
        icon={ChartColumn}
        title="No statistics yet"
        description="Create a unit with lessons and exercises, and its numbers will show up here."
        action={
          <Button asChild>
            <Link to={teacherPaths.dashboard}>Go to My content</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <StatGrid>
        <StatTile label="Units" value={formatNumber(stats.totalUnits)} />
        <StatTile label="Lessons" value={formatNumber(stats.totalLessons)} />
        <StatTile label="Exercises" value={formatNumber(stats.totalExercises)} />
        <StatTile label="XP available" value={formatNumber(stats.totalXp)} hint="What students can earn in total" />
      </StatGrid>

      <div className="grid gap-4 lg:grid-cols-2">
        <CountBarChart
          title="XP available by unit"
          description="The sum of the XP rewards of each unit's lessons."
          data={xp}
          categoryLabel="Unit"
          unit="XP"
        />
        <CountBarChart title="Lessons by unit" data={lessons} categoryLabel="Unit" unit="lessons" />
        <div className="lg:col-span-2">
          <CountBarChart
            title="Exercises by type"
            description="Across all your units."
            data={types}
            categoryLabel="Type"
            unit="exercises"
          />
        </div>
      </div>

      <UnitStatsTable units={stats.units} />
    </div>
  );
}