import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { ErrorState } from '@/shared/components/ErrorState';
import { HskBadge } from '@/shared/components/HskBadge';
import { PageHeader } from '@/shared/components/PageHeader';
import { SectionSpinner } from '@/shared/components/Spinner';
import { useDialogTarget } from '@/shared/hooks/useDialogTarget';
import { formatDateTime, pluralize } from '@/shared/lib/format';
import { parseIdParam } from '@/shared/lib/params';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { useDeleteAnalysis } from '../api/mutations';
import { useAnalysis } from '../api/queries';
import { AddToFlashcardsDialog } from '../components/AddToFlashcardsDialog';
import { HskLegend, TokenFlow } from '../components/TokenFlow';
import { TokenDetail } from '../components/TokenDetail';
import { VocabularyTable } from '../components/VocabularyTable';
import { languageLabel } from '../model/languages';
import { analysisPaths } from '../model/paths';
import { vocabularyOf } from '../model/tokens';
import type { AnalysisToken } from '../model/types';

export function AnalysisResultPage() {
  const analysisId = parseIdParam(useParams().analysisId);
  if (analysisId === null) {
    return <Navigate to={analysisPaths.root} replace />;
  }
  return <AnalysisResult analysisId={analysisId} />;
}

function AnalysisResult({ analysisId }: { analysisId: number }) {
  const navigate = useNavigate();
  const analysis = useAnalysis(analysisId);
  const deleteAnalysis = useDeleteAnalysis();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [added, setAdded] = useState<ReadonlySet<string>>(new Set());
  const cardDialog = useDialogTarget<AnalysisToken>();
  const deleteDialog = useDialogTarget<null>();

  const back = { to: analysisPaths.root, label: 'Text analysis' };

  if (analysis.isPending) {
    return <SectionSpinner />;
  }
  if (analysis.isError) {
    return <ErrorState message={analysis.error.message} onRetry={() => void analysis.refetch()} back={back} />;
  }

  const { tokens, createdAt, sourceType, overallHskLevel, translatedText, translationLanguage } = analysis.data;
  const selected = tokens.find((token) => token.positionIndex === selectedIndex) ?? null;
  const vocabulary = vocabularyOf(tokens);
  const languageName = translationLanguage ? languageLabel(translationLanguage) : null;

  const handleAdded = (token: AnalysisToken) => {
    setAdded((current) => new Set(current).add(token.hanzi));
    cardDialog.onOpenChange(false);
  };

  const confirmDelete = () =>
    deleteAnalysis.mutate(analysisId, {
      onSuccess: () => void navigate(analysisPaths.root, { replace: true }),
    });

  const handleDeleteOpenChange = (open: boolean) => {
    deleteDialog.onOpenChange(open);
    if (!open) {
      deleteAnalysis.reset();
    }
  };

  return (
    <section className="animate-fade-in space-y-6">
      <PageHeader
        title="Analysis"
        description={formatDateTime(createdAt)}
        back={back}
        actions={
          <Button variant="outline" onClick={() => deleteDialog.openFor(null)}>
            <Trash2 aria-hidden />
            Delete
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <HskBadge level={overallHskLevel} emptyLabel="Not in HSK" />
        <Badge variant="outline">{sourceType === 'OCR' ? 'Image' : 'Typed'}</Badge>
        {languageName && <Badge variant="secondary">{languageName}</Badge>}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card>
          <CardHeader>
            <CardTitle role="heading" aria-level={2} className="font-display text-base">
              Text
            </CardTitle>
            <CardDescription>Select a word to see its meaning.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <TokenFlow tokens={tokens} selected={selectedIndex} onSelect={(token) => setSelectedIndex(token.positionIndex)} />
            <HskLegend />
          </CardContent>
        </Card>

        <aside className="lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:sticky lg:top-6 lg:self-start">
          <TokenDetail
            token={selected}
            isAdded={selected !== null && added.has(selected.hanzi)}
            onAdd={(token) => cardDialog.openFor(token)}
          />
        </aside>

        {translatedText && (
          <Card>
            <CardHeader>
              <CardTitle role="heading" aria-level={2} className="font-display text-base">
                Translation
              </CardTitle>
              {languageName && <CardDescription>{languageName}</CardDescription>}
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{translatedText}</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle role="heading" aria-level={2} className="font-display text-base">
              Vocabulary
            </CardTitle>
            <CardDescription>{pluralize(vocabulary.length, 'distinct word')} in this text.</CardDescription>
          </CardHeader>
          <CardContent>
            <details className="text-sm">
              <summary className="w-fit cursor-pointer text-muted-foreground hover:text-foreground">
                View as table
              </summary>
              <div className="mt-2">
                <VocabularyTable entries={vocabulary} added={added} onAdd={(token) => cardDialog.openFor(token)} />
              </div>
            </details>
          </CardContent>
        </Card>
      </div>

      <AddToFlashcardsDialog
        open={cardDialog.isOpen}
        onOpenChange={cardDialog.onOpenChange}
        token={cardDialog.target}
        onAdded={handleAdded}
      />

      <ConfirmDialog
        open={deleteDialog.isOpen}
        onOpenChange={handleDeleteOpenChange}
        title="Delete this analysis?"
        description="The text and its analysis will be permanently deleted. Flashcards you created from it are kept."
        confirmLabel="Delete analysis"
        isPending={deleteAnalysis.isPending}
        error={deleteAnalysis.isError ? deleteAnalysis.error.message : undefined}
        onConfirm={confirmDelete}
      />
    </section>
  );
}