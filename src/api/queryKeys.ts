import type { TransactionQuery } from './types';

/** One place for every react-query key, so invalidation stays consistent. */
export const queryKeys = {
  me: ['auth', 'me'] as const,
  accounts: ['accounts'] as const,
  budgets: ['budgets'] as const,
  transactions: {
    all: ['transactions'] as const,
    list: (q: TransactionQuery = {}) => ['transactions', 'list', q] as const,
    summary: ['transactions', 'summary'] as const,
    monthly: (year: number, month: number) => ['transactions', 'monthly', year, month] as const,
  },
};
