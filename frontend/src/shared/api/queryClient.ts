import { QueryClient } from '@tanstack/react-query';
import type { ApiError } from './apiError';

// Every queryFn/mutationFn goes through apiClient, which only rejects with ApiError.
declare module '@tanstack/react-query' {
  interface Register {
    defaultError: ApiError;
  }
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error) => !error.isClientError && failureCount < 2,
    },
    mutations: {
      retry: false,
    },
  },
});