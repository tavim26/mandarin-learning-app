// src/features/admin-overview/components/LearnerStatsSection.tsx
import { useMemo } from 'react';
import { ChartColumn } from 'lucide-react';
import type { Loadable } from '@/shared/api/loadable';
import { CountBarChart } from '@/shared/components/charts/CountBarChart';
import { EmptyState } from '@/shared/components/EmptyState';
import { LoadableContent } from '@/shared/components/LoadableContent';
import { Meter } from '@/shared/components/Meter';
import { StatGrid, StatTile } from '@/shared/components/StatTile';
import { formatNumber, formatPercent, pluralize } from '@/shared/lib/format';
import { Card, CardContent } from '@/shared/ui/card';
import { levelDistribution, type LearnerStats } from '../model/learners';
import { OverviewCard } from './OverviewCard';
import { TopLearnersList } from './TopLearnersList';

const TOP_COUNT = 10;

export function LearnerStatsSection({ state }: { state: Loadable<LearnerStats> }) {
  return (
    <section aria-labelledby="learners-heading" className="space-y-4">
      <h2 id="learners-heading" className="text-xl">
        Learners
      </h2>
      <LoadableContent state={state} errorTitle="Could not load learner statistics">
        {(stats) => <LearnerStatsContent stats={stats} />}
      </LoadableContent>
    </section>
  );
}

function LearnerStatsContent({ stats }: { stats: LearnerStats }) {
  const levels = useMemo(() => levelDistribution(stats.learners), [stats.learners]);

  if (stats.learners.length === 0) {
    return (
      <EmptyState
        icon={ChartColumn}
        title="No learning activity yet"
        description="Statistics appear once students attempt their first exercise."
      />
    );
  }

  const started = stats.learners.length;

  return (
    <div className="space-y-6">
      <StatGrid>
        <StatTile label="Active learners" value={formatNumber(started)} />
        <StatTile label="Total XP" value={formatNumber(stats.totalXp)} />
        <StatTile label="Median XP" value={formatNumber(stats.medianXp)} />
        <StatTile label="Highest level" value={formatNumber(stats.highestLevel)} />
      </StatGrid>

      <Card>
        <CardContent className="space-y-3">
          <p className="text-sm">
            <span className="font-semibold tabular-nums">{formatNumber(started)}</span> of{' '}
            {pluralize(stats.studentCount, 'student')} have attempted at least one exercise (
            {formatPercent(started, stats.studentCount)}).
          </p>
          <Meter value={started} max={stats.studentCount} label="Students who attempted an exercise" />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <CountBarChart
          title="Learners by level"
          description="Each level is 100 XP. Students who have not started are not included."
          data={levels}
          categoryLabel="Level"
          unit="learners"
        />
        <OverviewCard title={`Top ${TOP_COUNT} by XP`}>
          <TopLearnersList learners={stats.learners.slice(0, TOP_COUNT)} />
        </OverviewCard>
      </div>

      {stats.orphanCount > 0 && (
        <p role="note" className="text-xs text-muted-foreground">
          {pluralize(stats.orphanCount, 'progress record')} belong
          {stats.orphanCount === 1 ? 's' : ''} to deleted accounts and{' '}
          {stats.orphanCount === 1 ? 'is' : 'are'} not counted above.
        </p>
      )}
    </div>
  );
}