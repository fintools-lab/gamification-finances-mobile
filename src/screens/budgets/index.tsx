import React from 'react';

import { Screen } from '@/components/ui';
import { BudgetList, CurrentBudgetCard } from '@/features/budgets';
import { useRefreshAll } from '@/shared/hooks/useRefreshAll';

const BudgetsScreen = () => {
  const { refreshing, refresh } = useRefreshAll();
  return (
    <Screen
      title="Budgets"
      subtitle="Plan the month, then beat it."
      onRefresh={refresh}
      refreshing={refreshing}>
      <CurrentBudgetCard />
      <BudgetList />
    </Screen>
  );
};

export default BudgetsScreen;
