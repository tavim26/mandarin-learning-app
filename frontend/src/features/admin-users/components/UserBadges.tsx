// src/features/admin-users/components/UserBadges.tsx
import { cn } from '@/shared/lib/utils';
import { Badge } from '@/shared/ui/badge';
import { ROLE_LABEL } from '../model/users';
import type { ManagedRole } from '../model/types';

const ROLE_STYLE: Record<ManagedRole, string> = {
  STUDENT: 'bg-student/10 text-student',
  TEACHER: 'bg-teacher/10 text-teacher',
};

export function RoleBadge({ role }: { role: ManagedRole }) {
  return (
    <span className={cn('inline-flex h-5 items-center rounded-full px-2 text-xs font-medium', ROLE_STYLE[role])}>
      {ROLE_LABEL[role]}
    </span>
  );
}

export function StatusBadge({ banned }: { banned: boolean }) {
  return <Badge variant={banned ? 'destructive' : 'secondary'}>{banned ? 'Banned' : 'Active'}</Badge>;
}