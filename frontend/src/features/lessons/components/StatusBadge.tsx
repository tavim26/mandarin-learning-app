import type { LessonStatus } from '@/features/progress';
import { cn } from '@/shared/lib/utils';

const STATUSES: Record<LessonStatus, { label: string; className: string }> = {
  NOT_STARTED: { label: 'Not started', className: 'bg-muted text-muted-foreground' },
  IN_PROGRESS: { label: 'In progress', className: 'bg-primary/10 text-primary' },
  COMPLETED: { label: 'Completed', className: 'bg-student/10 text-student' },
};

export function StatusBadge({ status }: { status: LessonStatus }) {
  const { label, className } = STATUSES[status];
  return (
    <span className={cn('inline-flex h-5 items-center rounded-full px-2 text-xs font-medium', className)}>
      {label}
    </span>
  );
}