import { BookOpen } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { useUnits } from '@/features/content';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { PageHeader } from '@/shared/components/PageHeader';
import { SectionSpinner } from '@/shared/components/Spinner';
import { parseIdParam } from '@/shared/lib/params';
import { LevelFilter } from '../components/LevelFilter';
import { UnitCard } from '../components/UnitCard';

export function LessonsPage() {
  const units = useUnits();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedLevel = parseIdParam(searchParams.get('hsk') ?? undefined);

  const changeLevel = (level: number | null) =>
    setSearchParams(level === null ? {} : { hsk: String(level) }, { replace: true });

  return (
    <section className="animate-fade-in space-y-6">
      <PageHeader title="Lessons" description="Pick a unit and practice with auto-graded exercises." />

      {units.isPending ? (
        <SectionSpinner />
      ) : units.isError ? (
        <ErrorState message={units.error.message} onRetry={() => void units.refetch()} />
      ) : units.data.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No units yet"
          description="Your teachers have not published any units. Check back soon."
        />
      ) : (
        <UnitGrid units={units.data} requestedLevel={requestedLevel} onLevelChange={changeLevel} />
      )}
    </section>
  );
}

interface UnitGridProps {
  units: NonNullable<ReturnType<typeof useUnits>['data']>;
  requestedLevel: number | null;
  onLevelChange: (level: number | null) => void;
}

function UnitGrid({ units, requestedLevel, onLevelChange }: UnitGridProps) {
  const levels = [...new Set(units.flatMap((unit) => (unit.hskLevel === null ? [] : [unit.hskLevel])))].sort(
    (a, b) => a - b,
  );
  const activeLevel = requestedLevel !== null && levels.includes(requestedLevel) ? requestedLevel : null;
  const visible = activeLevel === null ? units : units.filter((unit) => unit.hskLevel === activeLevel);

  return (
    <>
      {levels.length > 1 && <LevelFilter levels={levels} value={activeLevel} onChange={onLevelChange} />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((unit) => (
          <UnitCard key={unit.id} unit={unit} />
        ))}
      </div>
    </>
  );
}