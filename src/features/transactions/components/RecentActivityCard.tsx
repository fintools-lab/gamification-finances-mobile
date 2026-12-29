import React from 'react';
import { Pressable } from 'react-native';

import { AppText, Card, EmptyState, ErrorState, LoadingState } from '@/components/ui';

import { useRecentTransactions } from '../api/transactionQueries';
import { TransactionRow } from './TransactionRow';

export interface RecentActivityCardProps {
  onSeeAll: () => void;
  limit?: number;
}

/** The latest few transactions with a link to the full list. */
export const RecentActivityCard = ({ onSeeAll, limit = 5 }: RecentActivityCardProps) => {
  const recent = useRecentTransactions(limit);
  return (
    <Card
      title="Recent activity"
      action={
        <Pressable accessibilityRole="link" onPress={onSeeAll}>
          <AppText variant="label" color="primary">
            See all
          </AppText>
        </Pressable>
      }>
      {recent.isLoading ? (
        <LoadingState />
      ) : recent.isError ? (
        <ErrorState error={recent.error} onRetry={recent.refetch} />
      ) : recent.data?.data.length ? (
        recent.data.data.map(tx => <TransactionRow key={tx.id} tx={tx} />)
      ) : (
        <EmptyState title="No transactions yet" message="Log your first one to earn XP." />
      )}
    </Card>
  );
};
