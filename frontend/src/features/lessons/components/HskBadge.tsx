import { cn } from '@/shared/lib/utils';

const HSK_STYLES: Record<number, string> = {
  1: 'bg-hsk-1/10 text-hsk-1',
  2: 'bg-hsk-2/10 text-hsk-2',
  3: 'bg-hsk-3/10 text-hsk-3',
  4: 'bg-hsk-4/10 text-hsk-4',
  5: 'bg-hsk-5/10 text-hsk-5',
  6: 'bg-hsk-6/10 text-hsk-6',
};

const UNKNOWN_STYLE = 'bg-hsk-unknown/10 text-hsk-unknown';

export function HskBadge({ level }: { level: number | null }) {
  const style = level === null ? UNKNOWN_STYLE : (HSK_STYLES[level] ?? UNKNOWN_STYLE);
  return (
    <span className={cn('inline-flex h-5 items-center rounded-full px-2 text-xs font-medium', style)}>
      {level === null ? 'No level' : `HSK ${level}`}
    </span>
  );
}