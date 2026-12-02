import { analysisPaths, type StudentStats } from '@/features/analysis';
import type { Loadable } from '@/shared/api/loadable';
import { LoadableContent } from '@/shared/components/LoadableContent';
import { Meter } from '@/shared/components/Meter';
import { formatNumber } from '@/shared/lib/format';
import { DashboardCard } from './DashboardCard';

export function VocabularyCoverageCard({ state }: { state: Loadable<StudentStats> }) {
  return (
    <DashboardCard title="Vocabulary coverage" action={{ to: analysisPaths.root, label: 'Analyze a text' }}>
      <LoadableContent state={state} compact>
        {(stats) =>
          stats.vocabularyCoverage.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Analyze a Chinese text to see how much of each HSK level you have met.
            </p>
          ) : (
            <ul className="space-y-4">
              {stats.vocabularyCoverage.map((level) => (
                <li key={level.hskLevel} className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                    <span className="font-medium">HSK {level.hskLevel}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {formatNumber(level.uniqueWords)} / {formatNumber(level.totalWords)} words ·{' '}
                      {level.percentage.toFixed(1)}%
                    </span>
                  </div>
                  <Meter value={level.uniqueWords} max={level.totalWords} label={`HSK ${level.hskLevel} words met`} />
                </li>
              ))}
            </ul>
          )
        }
      </LoadableContent>
    </DashboardCard>
  );
}