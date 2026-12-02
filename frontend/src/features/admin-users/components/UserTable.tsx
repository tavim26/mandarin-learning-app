// src/features/admin-users/components/UserTable.tsx
import { Ban, EllipsisVertical, KeyRound, Pencil, ShieldCheck, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table';
import type { ManagedUser } from '../model/types';
import { RoleBadge, StatusBadge } from './UserBadges';

interface UserTableProps {
  users: readonly ManagedUser[];
  onEdit: (user: ManagedUser) => void;
  onResetPassword: (user: ManagedUser) => void;
  onToggleBan: (user: ManagedUser) => void;
  onDelete: (user: ManagedUser) => void;
}

export function UserTable({ users, onEdit, onResetPassword, onToggleBan, onDelete }: UserTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <Table>
        <TableCaption className="sr-only">Students and teachers</TableCaption>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Name</TableHead>
            <TableHead className="hidden md:table-cell">Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead className="hidden lg:table-cell">Nickname / title</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-12">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <div className="max-w-56 truncate font-medium">{user.fullName}</div>
                {/* Below md the email column is hidden, so it moves under the name. */}
                <div className="max-w-56 truncate text-xs text-muted-foreground md:hidden">{user.email}</div>
              </TableCell>
              <TableCell className="hidden text-muted-foreground md:table-cell">
                <div className="max-w-64 truncate">{user.email}</div>
              </TableCell>
              <TableCell>
                <RoleBadge role={user.role} />
              </TableCell>
              <TableCell className="hidden lg:table-cell">
                {user.profile ? (
                  <div className="max-w-48 truncate">{user.profile}</div>
                ) : (
                  <span className="text-muted-foreground">Not set</span>
                )}
              </TableCell>
              <TableCell>
                <StatusBadge banned={user.banned} />
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${user.fullName}`}>
                      <EllipsisVertical />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => onEdit(user)}>
                      <Pencil aria-hidden />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => onResetPassword(user)}>
                      <KeyRound aria-hidden />
                      Reset password
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => onToggleBan(user)}>
                      {user.banned ? <ShieldCheck aria-hidden /> : <Ban aria-hidden />}
                      {user.banned ? 'Unban' : 'Ban'}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onSelect={() => onDelete(user)}>
                      <Trash2 aria-hidden />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}