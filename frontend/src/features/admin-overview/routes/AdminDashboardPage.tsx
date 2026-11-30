// src/features/admin-overview/routes/AdminDashboardPage.tsx
import type { Loadable } from '@/shared/api/loadable';
import { ErrorState } from '@/shared/components/ErrorState';
import { LoadableContent } from '@/shared/components/LoadableContent';
import { PageHeader } from '@/shared/components/PageHeader';
import { SectionSpinner } from '@/shared/components/Spinner';
import { StatGrid, StatTile } from '@/shared/components/StatTile';
import { formatNumber, formatPercent } from '@/shared/lib/format';
import { adminUserPaths, useManagedUsers, type ManagedUser } from '@/features/admin-users';
import { useLearnerStats } from '../api/queries';
import { NewestAccounts } from '../components/NewestAccounts';
import { OverviewCard } from '../components/OverviewCard';
import { TopLearnersList } from '../components/TopLearnersList';
import { countAccounts } from '../model/accounts';
import type { LearnerStats } from '../model/learners';
import { adminOverviewPaths } from '../model/paths';

const TOP_LEARNERS = 5;

export function AdminDashboardPage() {
  const accounts = useManagedUsers();
  const learners = useLearnerStats();

  return (
    <section className="animate-fade-in space-y-6">
      <PageHeader title="Dashboard" description="A quick look at the platform." />

      {accounts.users ? (
        <DashboardContent users={accounts.users} learners={learners} />
      ) : accounts.error ? (
        <ErrorState message={accounts.error.message} onRetry={accounts.refetch} />
      ) : (
        <SectionSpinner />
      )}
    </section>
  );
}

function DashboardContent({ users, learners }: { users: ManagedUser[]; learners: Loadable<LearnerStats> }) {
  const counts = countAccounts(users);

  return (
    <>
      <StatGrid>
        <StatTile label="Students" value={formatNumber(counts.students)} />
        <StatTile label="Teachers" value={formatNumber(counts.teachers)} />
        <StatTile label="Banned accounts" value={formatNumber(counts.banned)} />
        <StartedLearningTile state={learners} />
      </StatGrid>

      <div className="grid gap-6 lg:grid-cols-2">
        <OverviewCard title="Newest accounts" action={{ to: adminUserPaths.list, label: 'Manage users' }}>
          <NewestAccounts users={users} />
        </OverviewCard>

        <OverviewCard title="Top learners" action={{ to: adminOverviewPaths.stats, label: 'All statistics' }}>
          <LoadableContent state={learners} compact>
            {(stats) =>
              stats.learners.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">No learning activity yet.</p>
              ) : (
                <TopLearnersList learners={stats.learners.slice(0, TOP_LEARNERS)} />
              )
            }
          </LoadableContent>
        </OverviewCard>
      </div>
    </>
  );
}

function StartedLearningTile({ state }: { state: Loadable<LearnerStats> }) {
  if (state.status === 'success') {
    const { learners, studentCount } = state.data;
    return (
      <StatTile
        label="Started learning"
        value={formatNumber(learners.length)}
        hint={`of ${formatNumber(studentCount)} students (${formatPercent(learners.length, studentCount)})`}
      />
    );
  }
  return (
    <StatTile
      label="Started learning"
      value="–"
      hint={state.status === 'error' ? 'Progress data could not be loaded' : 'Loading…'}
    />
  );
}