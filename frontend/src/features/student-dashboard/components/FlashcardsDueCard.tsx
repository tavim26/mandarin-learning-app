import { Link } from 'react-router';
import { flashcardPaths, type TotalDue } from '@/features/flashcards';
import type { Loadable } from '@/shared/api/loadable';
import { LoadableContent } from '@/shared/components/LoadableContent';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { DashboardCard } from './DashboardCard';

export function FlashcardsDueCard({ state }: { state: Loadable<TotalDue> }) {
  return (
    <DashboardCard title="Flashcards due" action={{ to: flashcardPaths.list, label: 'All sets' }}>
      <LoadableContent state={state} compact>
        {(due) =>
          due.totalDue === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              You are all caught up. Cards show up here when they are due for review.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {due.bySet.map((set) => (
                <li key={set.setId} className="flex items-center gap-3 py-2.5">
                  <p className="min-w-0 flex-1 truncate text-sm font-medium">{set.setTitle}</p>
                  <Badge variant="destructive">{set.dueCount} due</Badge>
                  <Button asChild size="sm" variant="outline">
                    <Link to={flashcardPaths.review(set.setId)}>Study</Link>
                  </Button>
                </li>
              ))}
            </ul>
          )
        }
      </LoadableContent>
    </DashboardCard>
  );
}