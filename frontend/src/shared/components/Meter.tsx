// src/shared/components/Meter.tsx
import { cn } from '@/shared/lib/utils';

interface MeterProps {
  value: number;
  max: number;
  label: string;
  className?: string;
}

export function Meter({ value, max, label, className }: MeterProps) {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-primary/15', className)}
    >
      <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${percent}%` }} />
    </div>
  );
}