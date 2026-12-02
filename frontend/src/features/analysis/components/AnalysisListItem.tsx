import { Link } from 'react-router';
import { HskBadge } from '@/shared/components/HskBadge';
import { chineseLang } from '@/shared/lib/chinese';
import { formatDateTime } from '@/shared/lib/format';
import { Badge } from '@/shared/ui/badge';
import { Card, CardContent } from '@/shared/ui/card';
import { languageLabel } from '../model/languages';
import { analysisPaths } from '../model/paths';
import { excerpt } from '../model/tokens';
import type { AnalysisSummary } from '../model/types';

export function AnalysisListItem({ analysis }: { analysis: AnalysisSummary }) {
  return (
    <Card className="relative transition-shadow hover:shadow-card-hover">
      <CardContent className="space-y-2">
        <p lang={chineseLang(analysis.rawText)} className="line-clamp-2 text-base">
          {/* The link stretches over the whole card. */}
          <Link
            to={analysisPaths.detail(analysis.id)}
            className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
          >
            {excerpt(analysis.rawText)}
          </Link>
        </p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <HskBadge level={analysis.overallHskLevel} emptyLabel="Not in HSK" />
          <Badge variant="outline">{analysis.sourceType === 'OCR' ? 'Image' : 'Typed'}</Badge>
          {analysis.translationLanguage && <span>{languageLabel(analysis.translationLanguage)}</span>}
          <span>{formatDateTime(analysis.createdAt)}</span>
        </div>
      </CardContent>
    </Card>
  );
}