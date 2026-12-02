import { CircleCheck } from 'lucide-react';
import { Link } from 'react-router';
import { Spinner } from '@/shared/components/Spinner';
import { pluralize } from '@/shared/lib/format';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { flashcardPaths } from '../model/paths';
import { RATING_OPTIONS, type RatingKey } from '../model/review';

const TONES: Record<RatingKey, string> = {
  again: 'text-sm2-due',
  hard: 'text-sm2-learning',
  good: 'text-primary',
  easy: 'text-sm2-mature',
};

function countRatings(ratings: readonly RatingKey[]): Record<RatingKey, number> {
  const counts: Record<RatingKey, number> = { again: 0, hard: 0, good: 0, easy: 0 };
  for (const rating of ratings) {
    counts[rating] += 1;
  }
  return counts;
}

interface SessionSummaryProps {
  setId: number;
  ratings: readonly RatingKey[];
  hasMore: boolean;
  isLoadingMore: boolean;
  onContinue: () => void;
}

export function SessionSummary({ setId, ratings, hasMore, isLoadingMore, onContinue }: SessionSummaryProps) {
  const counts = countRatings(ratings);

  return (
    <section className="mx-auto max-w-sm animate-fade-in space-y-6 py-8 text-center">
      <CircleCheck className="mx-auto size-14 text-student" aria-hidden />
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Session complete</h1>
        <p className="text-sm text-muted-foreground">You reviewed {pluralize(ratings.length, 'card')}.</p>
      </div>

      <Card>
        <CardContent>
          <dl className="grid grid-cols-4 gap-2">
            {RATING_OPTIONS.map((option) => (
              <div key={option.key}>
                <dd className={cn('font-display text-2xl font-semibold', TONES[option.key])}>{counts[option.key]}</dd>
                <dt className="text-xs text-muted-foreground">{option.label}</dt>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-2">
        {hasMore && (
          <Button onClick={onContinue} disabled={isLoadingMore}>
            {isLoadingMore && <Spinner className="size-4 text-primary-foreground" label="Loading cards" />}
            Keep studying
          </Button>
        )}
        <Button asChild variant="outline">
          <Link to={flashcardPaths.set(setId)}>Back to set</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link to={flashcardPaths.list}>All flashcards</Link>
        </Button>
      </div>
    </section>
  );
}