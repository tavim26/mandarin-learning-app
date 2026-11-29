import { cn } from '@/shared/lib/utils';

export function BrandMark({ className }: { className?: string }) {
  return (
    <span lang="zh-Hans" className={cn('font-display font-bold text-primary', className)}>
      汉语
    </span>
  );
}