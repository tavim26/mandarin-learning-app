// src/features/profile/routes/ProfilePage.tsx
import { useSession } from '@/features/auth';
import { PageHeader } from '@/shared/components/PageHeader';
import { AccountCard } from '../components/AccountCard';
import { PasswordCard } from '../components/PasswordCard';
import { RoleDetailsCard } from '../components/RoleDetailsCard';

export function ProfilePage() {
  const session = useSession();

  if (!session) {
    return null;
  }

  return (
    <section className="mx-auto max-w-2xl animate-fade-in space-y-6">
      <PageHeader title="Profile" description="Manage your account details and password." />
      <AccountCard />
      <RoleDetailsCard role={session.role} />
      <PasswordCard />
    </section>
  );
}