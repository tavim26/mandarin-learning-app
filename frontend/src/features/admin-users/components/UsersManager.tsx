// src/features/admin-users/components/UsersManager.tsx
import { useMemo, useState } from 'react';
import { SearchX, Users } from 'lucide-react';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { EmptyState } from '@/shared/components/EmptyState';
import { Pagination } from '@/shared/components/Pagination';
import { useDialogTarget } from '@/shared/hooks/useDialogTarget';
import { pluralize } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { useDeleteUser, useToggleBan } from '../api/mutations';
import {
  DEFAULT_FILTERS,
  filterUsers,
  hasActiveFilters,
  USERS_PAGE_SIZE,
  type UserFilters,
} from '../model/filters';
import type { ManagedUser } from '../model/types';
import { EditUserDialog } from './EditUserDialog';
import { ResetPasswordDialog } from './ResetPasswordDialog';
import { UserFiltersBar } from './UserFiltersBar';
import { UserTable } from './UserTable';


export function UsersManager({ users }: { users: ManagedUser[] }) {
  const [filters, setFilters] = useState<UserFilters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);


  const editDialog = useDialogTarget<ManagedUser>();
  const resetDialog = useDialogTarget<ManagedUser>();
  const banDialog = useDialogTarget<ManagedUser>();
  const deleteDialog = useDialogTarget<ManagedUser>();

  const toggleBan = useToggleBan();
  const deleteUser = useDeleteUser();

  const filtered = useMemo(() => filterUsers(users, filters), [users, filters]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / USERS_PAGE_SIZE));
  
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * USERS_PAGE_SIZE, currentPage * USERS_PAGE_SIZE);

  const changeFilters = (next: UserFilters) => {
    setFilters(next);
    setPage(1);
  };

  const banTarget = banDialog.target;
  const deleteTarget = deleteDialog.target;

  const handleBanOpenChange = (open: boolean) => {
    banDialog.onOpenChange(open);
    if (!open) {
      toggleBan.reset();
    }
  };

  const handleDeleteOpenChange = (open: boolean) => {
    deleteDialog.onOpenChange(open);
    if (!open) {
      deleteUser.reset();
    }
  };

  const confirmBan = () => {
    if (banTarget) {
      toggleBan.mutate(banTarget, { onSuccess: () => banDialog.onOpenChange(false) });
    }
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      deleteUser.mutate(deleteTarget.id, { onSuccess: () => deleteDialog.onOpenChange(false) });
    }
  };

  return (
    <div className="space-y-4">
      {users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users yet"
          description="Students who register and accounts you create will show up here."
        />
      ) : (
        <>
          <UserFiltersBar filters={filters} onChange={changeFilters} />

          {filtered.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No users match your filters"
              description="Try a different search or clear the filters."
              action={
                hasActiveFilters(filters) ? (
                  <Button variant="outline" onClick={() => changeFilters(DEFAULT_FILTERS)}>
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <p role="status" className="text-sm text-muted-foreground">
                {pluralize(filtered.length, 'user')}
                {filtered.length !== users.length && ` (of ${users.length})`}
              </p>
              <UserTable
                users={visible}
                onEdit={(user) => editDialog.openFor(user)}
                onResetPassword={(user) => resetDialog.openFor(user)}
                onToggleBan={(user) => banDialog.openFor(user)}
                onDelete={(user) => deleteDialog.openFor(user)}
              />
              <Pagination page={currentPage} pageCount={pageCount} onPageChange={setPage} />
            </>
          )}
        </>
      )}

      <EditUserDialog open={editDialog.isOpen} onOpenChange={editDialog.onOpenChange} user={editDialog.target} />

      <ResetPasswordDialog
        open={resetDialog.isOpen}
        onOpenChange={resetDialog.onOpenChange}
        user={resetDialog.target}
      />

      <ConfirmDialog
        open={banDialog.isOpen}
        onOpenChange={handleBanOpenChange}
        variant={banTarget?.banned ? 'default' : 'destructive'}
        pendingLabel={banTarget?.banned ? 'Lifting ban' : 'Banning'}
        title={banTarget?.banned ? 'Unban this user?' : 'Ban this user?'}
        description={
          banTarget?.banned
            ? `${banTarget.fullName} will be able to sign in again.`
            : `${banTarget?.fullName ?? 'This user'} loses access within a few seconds, and cannot sign in until you lift the ban.`
        }
        confirmLabel={banTarget?.banned ? 'Unban' : 'Ban user'}
        isPending={toggleBan.isPending}
        error={toggleBan.isError ? toggleBan.error.message : undefined}
        onConfirm={confirmBan}
      />

      <ConfirmDialog
        open={deleteDialog.isOpen}
        onOpenChange={handleDeleteOpenChange}
        title="Delete this user?"
        description={`The account of ${deleteTarget?.fullName ?? 'this user'} (${deleteTarget?.email ?? ''}) will be permanently deleted. This cannot be undone.`}
        confirmLabel="Delete user"
        isPending={deleteUser.isPending}
        error={deleteUser.isError ? deleteUser.error.message : undefined}
        onConfirm={confirmDelete}
      />
    </div>
  );
}