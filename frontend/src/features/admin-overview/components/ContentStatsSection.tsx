// src/features/admin-overview/components/ContentStatsSection.tsx
import { useMemo } from 'react';
import { BookOpen } from 'lucide-react';
import type { Loadable } from '@/shared/api/loadable';
import { CountBarChart } from '@/shared/components/charts/CountBarChart';
import { EmptyState } from '@/shared/components/EmptyState';
import { LoadableContent } from '@/shared/components/LoadableContent';
import { pluralize } from '@/shared/lib/format';
import { unitsByHskLevel } from '../model/content';
import type { CourseUnit } from '../model/types';

export function ContentStatsSection({ state }: { state: Loadable<CourseUnit[]> }) {
  return (
    <section aria-labelledby="content-heading" className="space-y-4">
      <h2 id="content-heading" className="text-xl">
        Content
      </h2>
      <LoadableContent state={state} errorTitle="Could not load course content">
        {(units) => <ContentStatsContent units={units} />}
      </LoadableContent>
    </section>
  );
}

function ContentStatsContent({ units }: { units: CourseUnit[] }) {
  const byLevel = useMemo(() => unitsByHskLevel(units), [units]);

  if (units.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="No course units yet"
        description="Units created by teachers will be counted here."
      />
    );
  }

  return (
    <CountBarChart
      title="Course units by HSK level"
      description={`${pluralize(units.length, 'unit')} in total.`}
      data={byLevel}
      categoryLabel="HSK level"
      unit="units"
    />
  );
}