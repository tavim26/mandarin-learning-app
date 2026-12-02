// src/features/admin-overview/model/accounts.ts
import type { ManagedUser } from '@/features/admin-users';

export interface AccountCounts {
  students: number;
  teachers: number;
  banned: number;
}

export function countAccounts(users: readonly ManagedUser[]): AccountCounts {
  const counts: AccountCounts = { students: 0, teachers: 0, banned: 0 };

  for (const user of users) {
    if (user.role === 'STUDENT') {
      counts.students += 1;
    } else {
      counts.teachers += 1;
    }
    if (user.banned) {
      counts.banned += 1;
    }
  }

  return counts;
}