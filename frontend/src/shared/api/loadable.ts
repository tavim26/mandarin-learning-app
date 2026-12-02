// src/shared/api/loadable.ts
import type { UseQueryResult } from '@tanstack/react-query';
import type { ApiError } from './apiError';

/**
 * The three states a page section can be in. Rendering a section from one of these keeps the
 * loading and error handling of independent requests independent of each other.
 */
export type Loadable<T> =
  | { status: 'pending' }
  | { status: 'error'; error: ApiError; retry: () => void }
  | { status: 'success'; data: T };

export function toLoadable<T>(query: UseQueryResult<T>): Loadable<T> {
  if (query.data !== undefined) {
    return { status: 'success', data: query.data };
  }
  if (query.error) {
    return { status: 'error', error: query.error, retry: () => void query.refetch() };
  }
  return { status: 'pending' };
}