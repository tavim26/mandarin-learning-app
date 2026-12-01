import { levelProgress, XP_PER_LEVEL, type StudentSummary } from '@/features/progress';
import type { Loadable } from '@/shared/api/loadable';
import { LoadableContent } from '@/shared/components/LoadableContent';
import { Meter } from '@/shared/components/Meter';
import { formatNumber } from '@/shared/lib/format';
import { Card, CardContent } from '@/shared/ui/card';

export function LevelBanner({ state }: { state: Loadable<StudentSummary> }) {
  return (
    <Card>
      <CardContent>
        <LoadableContent state={state} compact>
          {(summary) => {
            const { xpIntoLevel, xpToNextLevel } = levelProgress(summary.xpTotal);
            const nextLevel = summary.level + 1;
            return (
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-display text-2xl font-semibold">Level {summary.level}</p>
                  <p className="text-sm text-muted-foreground tabular-nums">{formatNumber(summary.xpTotal)} XP</p>
                </div>
                <Meter value={xpIntoLevel} max={XP_PER_LEVEL} label={`Progress to level ${nextLevel}`} />
                <p className="text-xs text-muted-foreground">
                  {formatNumber(xpToNextLevel)} XP to level {nextLevel}
                </p>
              </div>
            );
          }}
        </LoadableContent>
      </CardContent>
    </Card>
  );
}