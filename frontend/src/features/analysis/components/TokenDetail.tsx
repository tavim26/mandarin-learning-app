import { Check, Plus } from 'lucide-react';
import { HskBadge } from '@/shared/components/HskBadge';
import { SpeakButton } from '@/shared/components/SpeakButton';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import type { AnalysisToken } from '../model/types';

interface TokenDetailProps {
  token: AnalysisToken | null;
  isAdded: boolean;
  onAdd: (token: AnalysisToken) => void;
}

export function TokenDetail({ token, isAdded, onAdd }: TokenDetailProps) {
  if (!token) {
    return (
      <Card>
        <CardContent>
          <p className="py-6 text-center text-sm text-muted-foreground">Select a word to see its meaning.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p lang="zh-Hans" className="font-display text-4xl font-semibold">
              {token.hanzi}
            </p>
            <p className="text-lg text-muted-foreground">{token.pinyin}</p>
          </div>
          <SpeakButton text={token.hanzi} />
        </div>

        <p className="text-base">{token.translation ?? 'No translation available.'}</p>

        <div className="flex flex-wrap gap-2">
          <HskBadge level={token.hskLevel} emptyLabel="Not in HSK" />
          {token.pos && (
            <Badge variant="secondary" className="capitalize">
              {token.pos}
            </Badge>
          )}
        </div>

        <Button variant={isAdded ? 'secondary' : 'default'} disabled={isAdded} onClick={() => onAdd(token)}>
          {isAdded ? <Check aria-hidden /> : <Plus aria-hidden />}
          {isAdded ? 'Added to flashcards' : 'Add to flashcards'}
        </Button>
      </CardContent>
    </Card>
  );
}