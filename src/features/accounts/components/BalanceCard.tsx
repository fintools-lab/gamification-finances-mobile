import React from 'react';

import { AppText, Card, ErrorState, LoadingState, Money } from '@/components/ui';

import { useAccounts } from '../api/accountQueries';
import { totalBalance } from '../model/accounts';

/** Net worth across all accounts. */
export const BalanceCard = () => {
  const accounts = useAccounts();
  return (
    <Card testID="dashboard-balance">
      <AppText variant="label" color="mutedForeground">
        Total balance
      </AppText>
      {accounts.isLoading ? (
        <LoadingState />
      ) : accounts.isError ? (
        <ErrorState error={accounts.error} onRetry={accounts.refetch} />
      ) : (
        <Money amount={totalBalance(accounts.data ?? [])} variant="moneyLg" />
      )}
      <AppText variant="caption" color="mutedForeground">
        across {accounts.data?.length ?? 0} accounts
      </AppText>
    </Card>
  );
};
