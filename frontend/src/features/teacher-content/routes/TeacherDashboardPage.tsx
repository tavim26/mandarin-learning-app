// src/features/teacher-content/routes/TeacherDashboardPage.tsx
import { BookOpen, Plus } from 'lucide-react';
import type { CourseUnit } from '@/features/content';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { PageHeader } from '@/shared/components/PageHeader';
import { SectionSpinner } from '@/shared/components/Spinner';
import { useDialogTarget } from '@/shared/hooks/useDialogTarget';
import { Button } from '@/shared/ui/button';
import { useTeacherUnits } from '../api/queries';
import { DeleteUnitDialog } from '../components/DeleteUnitDialog';
import { TeacherUnitCard } from '../components/TeacherUnitCard';
import { UnitFormDialog } from '../components/UnitFormDialog';
import { nextOrderIndex } from '../model/ordering';

export function TeacherDashboardPage() {
  const units = useTeacherUnits();
  const formDialog = useDialogTarget<CourseUnit>();
  const deleteDialog = useDialogTarget<CourseUnit>();

  const newUnitButton = (
    <Button onClick={() => formDialog.openFor(null)}>
      <Plus />
      New unit
    </Button>
  );

  return (
    <section className="animate-fade-in space-y-6">
      <PageHeader
        title="My content"
        description="The units you created. Open a unit to manage its lessons."
        actions={units.data && units.data.length > 0 ? newUnitButton : undefined}
      />

      {units.isPending ? (
        <SectionSpinner />
      ) : units.isError ? (
        <ErrorState message={units.error.message} onRetry={() => void units.refetch()} />
      ) : units.data.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="You have no units yet"
          description="Create your first unit, then add lessons, exercises and materials to it."
          action={newUnitButton}
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {units.data.map((unit) => (
            <li key={unit.id} className="contents">
              <TeacherUnitCard
                unit={unit}
                onEdit={() => formDialog.openFor(unit)}
                onDelete={() => deleteDialog.openFor(unit)}
              />
            </li>
          ))}
        </ul>
      )}

      <UnitFormDialog
        open={formDialog.isOpen}
        onOpenChange={formDialog.onOpenChange}
        unit={formDialog.target}
        nextOrderIndex={nextOrderIndex(units.data ?? [])}
      />

      <DeleteUnitDialog
        open={deleteDialog.isOpen}
        onOpenChange={deleteDialog.onOpenChange}
        unit={deleteDialog.target}
      />
    </section>
  );
}