import type { QueryClient, QueryKey } from '@tanstack/react-query';

import { queryKeys } from './query-keys';

/**
 * What becomes stale when an entity changes — the single source of truth for
 * cross-feature cache sync (same as the web app). Features don't know about
 * each other; they call `invalidateFor(qc, 'transaction')` and every dependent
 * view refetches. Gamification is derived from transactions + budgets on the
 * client, so it follows automatically.
 */
const AFFECTS = {
  // Lists, summaries, account balances and budget totals all move with a transaction.
  transaction: [queryKeys.transactions.all, queryKeys.accounts.all, queryKeys.budgets.all],
} as const satisfies Record<string, readonly QueryKey[]>;

export type InvalidationEntity = keyof typeof AFFECTS;

/**
 * Return this from `onSuccess` so the mutation stays pending until the
 * refetches land — no flash of stale totals.
 */
export const invalidateFor = (qc: QueryClient, entity: InvalidationEntity) =>
  Promise.all(AFFECTS[entity].map(queryKey => qc.invalidateQueries({ queryKey })));
