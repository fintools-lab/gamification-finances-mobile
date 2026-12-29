import type { Budget } from '@/api/types';
import { clampPercent } from '@/lib/format';

/** Budgets use 0-based months, like JS Date. */
export const findBudgetFor = (budgets: Budget[], date: Date): Budget | undefined =>
  budgets.find(b => b.year === date.getFullYear() && b.month === date.getMonth());

export interface BudgetUsage {
  planned: number;
  spent: number;
  remaining: number;
  /** 0–100, capped */
  percent: number;
  over: boolean;
}

export const budgetUsage = (budget: Pick<Budget, 'totalExpense'>, spent: number): BudgetUsage => ({
  planned: budget.totalExpense,
  spent,
  remaining: budget.totalExpense - spent,
  percent: budget.totalExpense > 0 ? clampPercent((spent / budget.totalExpense) * 100) : 0,
  over: spent > budget.totalExpense,
});

/** Bar color for a usage: over budget, close to it (>80%), or fine. */
export const usageTone = (usage: BudgetUsage): 'expense' | 'warning' | 'income' =>
  usage.over ? 'expense' : usage.percent > 80 ? 'warning' : 'income';
