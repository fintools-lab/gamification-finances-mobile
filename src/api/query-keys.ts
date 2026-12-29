import type { TransactionQuery } from './types';

/**
 * The single query-key registry (same shape as the web app's). Never write a
 * query key inline.
 *
 * Keys are hierarchical: invalidating a prefix invalidates everything under it
 * — `transactions.all` also refreshes lists, the summary and monthly totals.
 */
export const queryKeys = {
  user: {
    all: ['user'] as const,
    /** The signed-in user (`/auth/me`) — also verifies the stored token. */
    me: () => ['user', 'me'] as const,
  },
  accounts: {
    all: ['accounts'] as const,
    list: () => ['accounts', 'list'] as const,
  },
  budgets: {
    all: ['budgets'] as const,
    list: () => ['budgets', 'list'] as const,
  },
  transactions: {
    all: ['transactions'] as const,
    list: (query: TransactionQuery = {}) => ['transactions', 'list', query] as const,
    summary: () => ['transactions', 'summary'] as const,
    monthly: (year: number, month: number) => ['transactions', 'monthly', year, month] as const,
  },
};
