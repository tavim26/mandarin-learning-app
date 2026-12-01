import { hskBadgeStyle } from '@/shared/lib/hsk';
import { cn } from '@/shared/lib/utils';

interface HskBadgeProps {
  level: number | null;
  emptyLabel?: string;
}

export function HskBadge({ level, emptyLabel = 'No level' }: HskBadgeProps) {
  return (
    <span className={cn('inline-flex h-5 items-center rounded-full px-2 text-xs font-medium', hskBadgeStyle(level))}>
      {level === null ? emptyLabel : `HSK ${level}`}
    </span>
  );
}