import { parseIdParam } from '@/shared/lib/params';
import type { HistoryQuery, SortOrder, SourceType } from './types';

export const HISTORY_PAGE_SIZE = 10;

export const SOURCE_FILTERS = ['all', 'MANUAL', 'OCR'] as const;
export const SORT_ORDERS = ['newest', 'oldest'] as const;

export type SourceFilter = (typeof SOURCE_FILTERS)[number];

export interface HistoryFilters {
  page: number;
  source: SourceFilter;
  hskLevel: number | null;
  sort: SortOrder;
}

const MAX_HSK_LEVEL = 6;

function isOneOf<T extends string>(allowed: readonly T[], value: string): value is T {
  return (allowed as readonly string[]).includes(value);
}

export function parseFilters(params: URLSearchParams): HistoryFilters {
  const source = params.get('source');
  const sort = params.get('sort');
  const hskLevel = parseIdParam(params.get('hsk') ?? undefined);

  return {
    page: parseIdParam(params.get('page') ?? undefined) ?? 1,
    source: source !== null && isOneOf(SOURCE_FILTERS, source) ? source : 'all',
    hskLevel: hskLevel !== null && hskLevel <= MAX_HSK_LEVEL ? hskLevel : null,
    sort: sort !== null && isOneOf(SORT_ORDERS, sort) ? sort : 'newest',
  };
}

export function toSearchParams(filters: HistoryFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.page > 1) {
    params.set('page', String(filters.page));
  }
  if (filters.source !== 'all') {
    params.set('source', filters.source);
  }
  if (filters.hskLevel !== null) {
    params.set('hsk', String(filters.hskLevel));
  }
  if (filters.sort !== 'newest') {
    params.set('sort', filters.sort);
  }
  return params;
}

export function toHistoryQuery(filters: HistoryFilters): HistoryQuery {
  const source: SourceType | null = filters.source === 'all' ? null : filters.source;
  return { page: filters.page, size: HISTORY_PAGE_SIZE, source, hskLevel: filters.hskLevel, sort: filters.sort };
}