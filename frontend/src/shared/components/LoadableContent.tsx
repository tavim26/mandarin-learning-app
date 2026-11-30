// src/shared/components/LoadableContent.tsx
import type { ReactNode } from 'react';
import type { Loadable } from '@/shared/api/loadable';
import { Button } from '@/shared/ui/button';
import { ErrorAlert } from './ErrorAlert';
import { ErrorState } from './ErrorState';
import { SectionSpinner, Spinner } from './Spinner';

interface LoadableContentProps<T> {
  state: Loadable<T>;
  errorTitle?: string;
  compact?: boolean;
  children: (data: T) => ReactNode;
}

export function LoadableContent<T>({ state, errorTitle, compact = false, children }: LoadableContentProps<T>) {
  switch (state.status) {
    case 'pending':
      return compact ? (
        <div className="flex justify-center py-6">
          <Spinner />
        </div>
      ) : (
        <SectionSpinner />
      );
    case 'error':
      return compact ? (
        <div className="space-y-3">
          <ErrorAlert message={state.error.message} />
          <Button variant="outline" size="sm" onClick={state.retry}>
            Try again
          </Button>
        </div>
      ) : (
        <ErrorState title={errorTitle} message={state.error.message} onRetry={state.retry} />
      );
    case 'success':
      return <>{children(state.data)}</>;
  }
}