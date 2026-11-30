import { cn } from '@/shared/lib/utils';
import { Card, CardContent } from '@/shared/ui/card';
import type { SetStats } from '../model/types';

const percent = (part: number, total: number) => `${(part / total) * 100}%`;

export function SetStatsPanel({ stats }: { stats: SetStats }) {
  const tiles = [
    { label: 'New', value: stats.newCards, dot: 'bg-sm2-new' },
    { label: 'Learning', value: stats.learningCards, dot: 'bg-sm2-learning' },
    { label: 'Mature', value: stats.matureCards, dot: 'bg-sm2-mature' },
    { label: 'Due today', value: stats.dueToday, dot: 'bg-sm2-due' },
  ];

  return (
    <Card>
      <CardContent className="space-y-4">
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {tiles.map((tile) => (
            <div key={tile.label}>
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className={cn('size-2 rounded-full', tile.dot)} aria-hidden />
                {tile.label}
              </dt>
              <dd className="font-display text-2xl font-semibold">{tile.value}</dd>
            </div>
          ))}
        </dl>

        {stats.totalCards > 0 && (
          <div
            role="img"
            aria-label={`${stats.newCards} new, ${stats.learningCards} learning, ${stats.matureCards} mature cards`}
            className="flex h-2 overflow-hidden rounded-full bg-muted"
          >
            <div className="bg-sm2-new" style={{ width: percent(stats.newCards, stats.totalCards) }} />
            <div className="bg-sm2-learning" style={{ width: percent(stats.learningCards, stats.totalCards) }} />
            <div className="bg-sm2-mature" style={{ width: percent(stats.matureCards, stats.totalCards) }} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}