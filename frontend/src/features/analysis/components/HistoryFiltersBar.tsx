import { HSK_LEVELS } from '@/shared/lib/hsk';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { SORT_ORDERS, SOURCE_FILTERS, type HistoryFilters, type SourceFilter } from '../model/filters';
import type { SortOrder } from '../model/types';

const SOURCE_LABELS: Record<SourceFilter, string> = {
  all: 'All sources',
  MANUAL: 'Typed text',
  OCR: 'Images (OCR)',
};

const SORT_LABELS: Record<SortOrder, string> = {
  newest: 'Newest first',
  oldest: 'Oldest first',
};

type FilterChange = Partial<Pick<HistoryFilters, 'source' | 'hskLevel' | 'sort'>>;

interface HistoryFiltersBarProps {
  filters: HistoryFilters;
  onChange: (change: FilterChange) => void;
}

export function HistoryFiltersBar({ filters, onChange }: HistoryFiltersBarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Select
        value={filters.source}
        onValueChange={(value) => {
          const source = SOURCE_FILTERS.find((candidate) => candidate === value);
          if (source) {
            onChange({ source });
          }
        }}
      >
        <SelectTrigger aria-label="Filter by source" className="w-full sm:w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SOURCE_FILTERS.map((source) => (
            <SelectItem key={source} value={source}>
              {SOURCE_LABELS[source]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.hskLevel === null ? 'all' : String(filters.hskLevel)}
        onValueChange={(value) => {
          const level = HSK_LEVELS.find((candidate) => String(candidate) === value);
          onChange({ hskLevel: level ?? null });
        }}
      >
        <SelectTrigger aria-label="Filter by overall HSK level" className="w-full sm:w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All levels</SelectItem>
          {HSK_LEVELS.map((level) => (
            <SelectItem key={level} value={String(level)}>
              HSK {level}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.sort}
        onValueChange={(value) => {
          const sort = SORT_ORDERS.find((candidate) => candidate === value);
          if (sort) {
            onChange({ sort });
          }
        }}
      >
        <SelectTrigger aria-label="Sort order" className="w-full sm:w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SORT_ORDERS.map((order) => (
            <SelectItem key={order} value={order}>
              {SORT_LABELS[order]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}