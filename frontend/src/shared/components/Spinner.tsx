import { LoaderCircle } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

interface SpinnerProps {
  className?: string;
  label?: string;
}

export function Spinner({ className, label = 'Loading' }: SpinnerProps) {
  return (
    <LoaderCircle
      role="status"
      aria-label={label}
      className={cn('size-5 animate-spin text-primary', className)}
    />
  );
}

export function FullPageSpinner() {
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <Spinner className="size-8" />
    </div>
  );
}

export function SectionSpinner() {
  return (
    <div className="flex justify-center py-16">
      <Spinner className="size-8" />
    </div>
  );
}