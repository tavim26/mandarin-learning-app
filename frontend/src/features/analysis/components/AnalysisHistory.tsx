import { ScanText } from 'lucide-react';
import { Navigate, useSearchParams } from 'react-router';
import { toLoadable } from '@/shared/api/loadable';
import { EmptyState } from '@/shared/components/EmptyState';
import { LoadableContent } from '@/shared/components/LoadableContent';
import { Pagination } from '@/shared/components/Pagination';
import { cn } from '@/shared/lib/utils';
import { useAnalyses } from '../api/queries';
import { parseFilters, toHistoryQuery, toSearchParams, type HistoryFilters } from '../model/filters';
import { AnalysisListItem } from './AnalysisListItem';
import { HistoryFiltersBar } from './HistoryFiltersBar';

export function AnalysisHistory() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = parseFilters(searchParams);
  const history = useAnalyses(toHistoryQuery(filters));
  const hasFilters = filters.source !== 'all' || filters.hskLevel !== null;

  const update = (next: HistoryFilters) => setSearchParams(toSearchParams(next), { replace: true });

  return (
    <section aria-labelledby="history-heading" className="space-y-4">
      <h2 id="history-heading" className="font-display text-lg font-semibold">
        History
      </h2>

      <HistoryFiltersBar filters={filters} onChange={(change) => update({ ...filters, ...change, page: 1 })} />

      <LoadableContent state={toLoadable(history)} compact>
        {(page) => {
          if (page.total > 0 && page.items.length === 0) {
            return <Navigate to={{ search: toSearchParams({ ...filters, page: page.totalPages }).toString() }} replace />;
          }
          if (page.total === 0) {
            return (
              <EmptyState
                icon={ScanText}
                title={hasFilters ? 'No analyses match these filters' : 'No analyses yet'}
                description={
                  hasFilters
                    ? 'Try a different source or HSK level.'
                    : 'Analyze your first text above. It will show up here.'
                }
              />
            );
          }
          return (
            <>
              <ul className={cn('space-y-3', history.isPlaceholderData && 'opacity-60')}>
                {page.items.map((analysis) => (
                  <li key={analysis.id}>
                    <AnalysisListItem analysis={analysis} />
                  </li>
                ))}
              </ul>
              <Pagination
                page={page.page}
                pageCount={page.totalPages}
                onPageChange={(next) => update({ ...filters, page: next })}
              />
            </>
          );
        }}
      </LoadableContent>
    </section>
  );
}