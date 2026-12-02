// src/features/admin-users/components/UserFiltersBar.tsx
import { Search } from 'lucide-react';
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import {
  isOneOf,
  ROLE_FILTERS,
  STATUS_FILTERS,
  type RoleFilter,
  type StatusFilter,
  type UserFilters,
} from '../model/filters';

const ROLE_OPTIONS: Record<RoleFilter, string> = {
  all: 'All roles',
  STUDENT: 'Students',
  TEACHER: 'Teachers',
};

const STATUS_OPTIONS: Record<StatusFilter, string> = {
  all: 'All statuses',
  active: 'Active',
  banned: 'Banned',
};

interface UserFiltersBarProps {
  filters: UserFilters;
  onChange: (filters: UserFilters) => void;
}

export function UserFiltersBar({ filters, onChange }: UserFiltersBarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          aria-label="Search users"
          placeholder="Search by name, email, nickname or title"
          autoComplete="off"
          className="pl-8"
          value={filters.query}
          onChange={(event) => onChange({ ...filters, query: event.target.value })}
        />
      </div>

      <Select
        value={filters.role}
        onValueChange={(value) => isOneOf(ROLE_FILTERS, value) && onChange({ ...filters, role: value })}
      >
        <SelectTrigger aria-label="Filter by role" className="w-full sm:w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ROLE_FILTERS.map((role) => (
            <SelectItem key={role} value={role}>
              {ROLE_OPTIONS[role]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.status}
        onValueChange={(value) => isOneOf(STATUS_FILTERS, value) && onChange({ ...filters, status: value })}
      >
        <SelectTrigger aria-label="Filter by status" className="w-full sm:w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATUS_FILTERS.map((status) => (
            <SelectItem key={status} value={status}>
              {STATUS_OPTIONS[status]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}