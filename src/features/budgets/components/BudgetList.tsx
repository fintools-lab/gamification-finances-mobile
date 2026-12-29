import React, { useState } from 'react';

import { EmptyState, ErrorState, LoadingState } from '@/components/ui';

import { useBudgets } from '../api/budgetQueries';
import { BudgetSummaryCard } from './BudgetSummaryCard';

/** Every budget, newest first, with loading / error / empty states. */
export const BudgetList = () => {
  const budgets = useBudgets();
  const [openId, setOpenId] = useState<string | null>(null);

  if (budgets.isLoading) return <LoadingState />;
  if (budgets.isError) return <ErrorState error={budgets.error} onRetry={budgets.refetch} />;
  if (!budgets.data?.length) {
    return (
      <EmptyState
        emoji="🗓️"
        title="No budgets yet"
        message="Create your first monthly budget in the web app."
      />
    );
  }
  return (
    <>
      {budgets.data.map(b => (
        <BudgetSummaryCard
          key={b.id}
          budget={b}
          expanded={openId === b.id}
          onToggle={() => setOpenId(openId === b.id ? null : b.id)}
        />
      ))}
    </>
  );
};
