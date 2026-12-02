// src/features/teacher-content/routes/TeacherStatsPage.tsx
import { LoadableContent } from '@/shared/components/LoadableContent';
import { PageHeader } from '@/shared/components/PageHeader';
import { useTeacherStats } from '../api/queries';
import { TeacherStatsContent } from '../components/TeacherStatsContent';

export function TeacherStatsPage() {
  const stats = useTeacherStats();

  return (
    <section className="animate-fade-in space-y-6">
      <PageHeader title="Statistics" description="An overview of the content you created." />
      <LoadableContent state={stats} errorTitle="Could not load your statistics">
        {(data) => <TeacherStatsContent stats={data} />}
      </LoadableContent>
    </section>
  );
}