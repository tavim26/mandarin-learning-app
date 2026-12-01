import type { Loadable } from '@/shared/api/loadable';
import { StatTile } from '@/shared/components/StatTile';

interface LoadableStatTileProps<T> {
  label: string;
  state: Loadable<T>;
  value: (data: T) => string;
  hint?: (data: T) => string | undefined;
}

export function LoadableStatTile<T>({ label, state, value, hint }: LoadableStatTileProps<T>) {
  switch (state.status) {
    case 'success':
      return <StatTile label={label} value={value(state.data)} hint={hint?.(state.data)} />;
    case 'error':
      return <StatTile label={label} value="–" hint="Could not be loaded" />;
    case 'pending':
      return <StatTile label={label} value="–" hint="Loading…" />;
  }
}