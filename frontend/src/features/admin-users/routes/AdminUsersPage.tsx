// src/features/admin-users/routes/AdminUsersPage.tsx
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { ErrorState } from '@/shared/components/ErrorState';
import { PageHeader } from '@/shared/components/PageHeader';
import { SectionSpinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';
import { useManagedUsers } from '../api/queries';
import { CreateUserDialog } from '../components/CreateUserDialog';
import { UsersManager } from '../components/UsersManager';

export function AdminUsersPage() {
  const { users, error, refetch } = useManagedUsers();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <section className="animate-fade-in space-y-6">
      <PageHeader
        title="Users"
        description="Manage student and teacher accounts."
        actions={
          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus />
            New user
          </Button>
        }
      />

      {users ? (
        <UsersManager users={users} />
      ) : error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : (
        <SectionSpinner />
      )}

      <CreateUserDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
    </section>
  );
}