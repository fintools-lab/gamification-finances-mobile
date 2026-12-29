import { useMonthlySummary } from '@/features/transactions';

import { useBudgets } from '../api/budgetQueries';
import { budgetUsage, findBudgetFor } from '../model/budgetUsage';

/** This month's budget and how much of it is spent so far. */
export const useCurrentBudget = (today: Date = new Date()) => {
  const budgets = useBudgets();
  const monthly = useMonthlySummary(today.getFullYear(), today.getMonth());
  const budget = budgets.data ? findBudgetFor(budgets.data, today) : undefined;
  const usage = budget ? budgetUsage(budget, monthly.data?.totalExpense ?? 0) : undefined;
  return { budget, usage };
};
