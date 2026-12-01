import { PageHeader } from '@/shared/components/PageHeader';
import { AnalysisHistory } from '../components/AnalysisHistory';
import { NewAnalysisCard } from '../components/NewAnalysisCard';

export function AnalysisPage() {
  return (
    <section className="animate-fade-in space-y-8">
      <PageHeader
        title="Text analysis"
        description="Break any Chinese text into words and learn them with pinyin, meanings and HSK levels."
      />
      <NewAnalysisCard />
      <AnalysisHistory />
    </section>
  );
}