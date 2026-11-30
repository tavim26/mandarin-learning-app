import { cn } from '@/shared/lib/utils';
import type { CardStage } from '../model/types';

const STAGES: Record<CardStage, { label: string; className: string }> = {
  new: { label: 'New', className: 'bg-sm2-new/10 text-sm2-new' },
  learning: { label: 'Learning', className: 'bg-sm2-learning/10 text-sm2-learning' },
  mature: { label: 'Mature', className: 'bg-sm2-mature/10 text-sm2-mature' },
};

export function StageBadge({ stage }: { stage: CardStage }) {
  const { label, className } = STAGES[stage];
  return (
    <span className={cn('inline-flex h-5 items-center rounded-full px-2 text-xs font-medium', className)}>
      {label}
    </span>
  );
}