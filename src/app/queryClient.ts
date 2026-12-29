import { QueryClient } from '@tanstack/react-query';

import { normalizeError } from '@/shared/errors';

/** Retry only what retrying can fix (network, 5xx, 429) — at most twice. */
export const shouldRetry = (failureCount: number, error: unknown): boolean =>
  normalizeError(error).isRetryable && failureCount < 2;

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { staleTime: 30_000, retry: shouldRetry },
      mutations: { retry: false },
    },
  });
