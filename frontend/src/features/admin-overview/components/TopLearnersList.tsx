// src/features/admin-overview/components/TopLearnersList.tsx
import { StatusBadge } from '@/features/admin-users';
import { formatNumber } from '@/shared/lib/format';
import type { Learner } from '../model/learners';

/** A ranked list. Rank is the position in the list, which the caller has sorted by XP. */
export function TopLearnersList({ learners }: { learners: readonly Learner[] }) {
  return (
    <ol className="divide-y divide-border">
      {learners.map((learner, index) => (
        <li key={learner.id} className="flex items-center gap-3 py-2.5">
          <span className="w-6 shrink-0 text-center font-display text-sm font-semibold text-muted-foreground tabular-nums">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{learner.name}</p>
            {learner.nickname && <p className="truncate text-xs text-muted-foreground">@{learner.nickname}</p>}
          </div>
          {learner.banned && <StatusBadge banned />}
          <span className="shrink-0 text-xs text-muted-foreground">Level {learner.level}</span>
          <span className="w-20 shrink-0 text-right text-sm font-semibold tabular-nums">
            {formatNumber(learner.xp)} XP
          </span>
        </li>
      ))}
    </ol>
  );
}