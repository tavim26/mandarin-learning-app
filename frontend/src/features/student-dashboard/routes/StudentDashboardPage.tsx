import { useStudentStats, type StudentStats } from '@/features/analysis';
import { useSession } from '@/features/auth';
import { useTotalDue } from '@/features/flashcards';
import { useStudentSummary } from '@/features/progress';
import { toLoadable } from '@/shared/api/loadable';
import { PageHeader } from '@/shared/components/PageHeader';
import { StatGrid } from '@/shared/components/StatTile';
import { formatNumber, pluralize } from '@/shared/lib/format';
import { ContinueLearningCard } from '../components/ContinueLearningCard';
import { FlashcardsDueCard } from '../components/FlashcardsDueCard';
import { LevelBanner } from '../components/LevelBanner';
import { LoadableStatTile } from '../components/LoadableStatTile';
import { VocabularyCoverageCard } from '../components/VocabularyCoverageCard';

const countWords = (stats: StudentStats): number =>
  stats.vocabularyCoverage.reduce((total, level) => total + level.uniqueWords, 0);

export function StudentDashboardPage() {
  const firstName = useSession()?.fullName.trim().split(/\s+/)[0];
  const summary = toLoadable(useStudentSummary());
  const due = toLoadable(useTotalDue());
  const stats = toLoadable(useStudentStats());

  return (
    <section className="animate-fade-in space-y-6">
      <PageHeader
        title={firstName ? `Hello, ${firstName}` : 'Hello'}
        description="Here is where you left off."
      />

      <LevelBanner state={summary} />

      <StatGrid>
        <LoadableStatTile
          label="Lessons completed"
          state={summary}
          value={(data) => formatNumber(data.completedLessonsCount)}
        />
        <LoadableStatTile
          label="Lessons in progress"
          state={summary}
          value={(data) => formatNumber(data.inProgressLessonsCount)}
        />
        <LoadableStatTile
          label="Flashcards due"
          state={due}
          value={(data) => formatNumber(data.totalDue)}
          hint={(data) => (data.totalDue === 0 ? 'All caught up' : `in ${pluralize(data.bySet.length, 'set')}`)}
        />
        <LoadableStatTile
          label="Words discovered"
          state={stats}
          value={(data) => formatNumber(countWords(data))}
          hint={() => 'HSK words in your analyzed texts'}
        />
      </StatGrid>

      <div className="grid gap-6 lg:grid-cols-2">
        <ContinueLearningCard />
        <FlashcardsDueCard state={due} />
      </div>

      <VocabularyCoverageCard state={stats} />
    </section>
  );
}