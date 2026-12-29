import { useMemo } from 'react';

import { findBudgetFor, useBudgets } from '@/features/budgets';
import { useFinancialSummary, useTransactions } from '@/features/transactions';

import { computeProgress, type PlayerProgress } from '../model/progress';

/**
 * Level, XP, streak and achievements derived from the user's activity.
 * Uses the last 100 transactions for the streak (plenty for a daily streak).
 */
export const usePlayerProgress = (): { progress: PlayerProgress; isLoading: boolean } => {
  const summary = useFinancialSummary();
  const recent = useTransactions({ page: 1, limit: 100 });
  const budgets = useBudgets();

  const progress = useMemo(() => {
    const current = budgets.data ? findBudgetFor(budgets.data, new Date()) : undefined;
    const s = summary.data;
    return computeProgress({
      transactions: recent.data?.data ?? [],
      transactionCount: s ? s.incomeCount + s.expenseCount : 0,
      netBalance: s?.netBalance ?? 0,
      savingsRate: current?.savingsRate ?? 0,
    });
  }, [summary.data, recent.data, budgets.data]);

  return { progress, isLoading: summary.isLoading || recent.isLoading };
};
