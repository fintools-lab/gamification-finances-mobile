import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/api/query-keys';
import type { CreateTransactionRequest, TransactionQuery } from '@/api/types';
import { transactionsApi } from './transactionFetchers';

export const useTransactions = (query: TransactionQuery = { limit: 50 }) =>
  useQuery({
    queryKey: queryKeys.transactions.list(query),
    queryFn: () => transactionsApi.list(query),
  });

export const useRecentTransactions = (limit = 5) => useTransactions({ page: 1, limit });

export const useFinancialSummary = () =>
  useQuery({ queryKey: queryKeys.transactions.summary, queryFn: transactionsApi.summary });

/** `month` is 0-based. */
export const useMonthlySummary = (year: number, month: number) =>
  useQuery({
    queryKey: queryKeys.transactions.monthly(year, month),
    queryFn: () => transactionsApi.monthly(year, month),
  });

export const useCreateTransaction = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateTransactionRequest) => transactionsApi.create(body),
    // A transaction moves lists, summaries, account balances and XP.
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.transactions.all }),
        qc.invalidateQueries({ queryKey: queryKeys.accounts }),
      ]),
  });
};
