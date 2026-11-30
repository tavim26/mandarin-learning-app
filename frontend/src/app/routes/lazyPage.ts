import type { ComponentType } from 'react';

/**
 * Adapts a page module to React Router's `lazy` option.
 */
export function lazyPage<TModule>(load: () => Promise<TModule>, pick: (module: TModule) => ComponentType) {
  return async () => ({ Component: pick(await load()) });
}