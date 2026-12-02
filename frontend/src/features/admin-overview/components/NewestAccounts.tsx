// src/features/admin-overview/components/NewestAccounts.tsx
import { RoleBadge, StatusBadge, type ManagedUser } from '@/features/admin-users';

const LIMIT = 5;

export function NewestAccounts({ users }: { users: readonly ManagedUser[] }) {
  const newest = [...users].sort((a, b) => b.id - a.id).slice(0, LIMIT);

  if (newest.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">No accounts yet.</p>;
  }

  return (
    <ul className="divide-y divide-border">
      {newest.map((user) => (
        <li key={user.id} className="flex items-center gap-3 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user.fullName}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
          {user.banned && <StatusBadge banned />}
          <RoleBadge role={user.role} />
        </li>
      ))}
    </ul>
  );
}