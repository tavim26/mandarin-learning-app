// src/features/admin-overview/routes/AdminStatsPage.tsx
import { PageHeader } from '@/shared/components/PageHeader';
import { useCourseUnits, useLearnerStats } from '../api/queries';
import { ContentStatsSection } from '../components/ContentStatsSection';
import { LearnerStatsSection } from '../components/LearnerStatsSection';

export function AdminStatsPage() {
  const learners = useLearnerStats();
  const units = useCourseUnits();

  return (
    <section className="animate-fade-in space-y-8">
      <PageHeader title="Statistics" description="How students are progressing and what content the platform has." />
      <LearnerStatsSection state={learners} />
      <ContentStatsSection state={units} />
    </section>
  );
}