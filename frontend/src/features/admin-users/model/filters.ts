// src/features/admin-users/model/filters.ts
import type { ManagedRole, ManagedUser } from './types';

export const USERS_PAGE_SIZE = 10;

export const ROLE_FILTERS = ['all', 'STUDENT', 'TEACHER'] as const;
export const STATUS_FILTERS = ['all', 'active', 'banned'] as const;

export type RoleFilter = 'all' | ManagedRole;
export type StatusFilter = (typeof STATUS_FILTERS)[number];

export interface UserFilters {
  query: string;
  role: RoleFilter;
  status: StatusFilter;
}

export const DEFAULT_FILTERS: UserFilters = { query: '', role: 'all', status: 'all' };

export function isOneOf<T extends string>(allowed: readonly T[], value: string): value is T {
  return (allowed as readonly string[]).includes(value);
}

export function hasActiveFilters(filters: UserFilters): boolean {
  return filters.query.trim() !== '' || filters.role !== 'all' || filters.status !== 'all';
}

export function filterUsers(users: readonly ManagedUser[], filters: UserFilters): ManagedUser[] {
  const query = filters.query.trim().toLocaleLowerCase();

  return users.filter((user) => {
    if (filters.role !== 'all' && user.role !== filters.role) {
      return false;
    }
    if (filters.status === 'active' && user.banned) {
      return false;
    }
    if (filters.status === 'banned' && !user.banned) {
      return false;
    }
    if (query === '') {
      return true;
    }
    const haystack = `${user.fullName}\n${user.email}\n${user.profile ?? ''}`.toLocaleLowerCase();
    return haystack.includes(query);
  });
}