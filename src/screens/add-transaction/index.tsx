import React from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';

import type { AppScreenProps } from '@/app/navigation/types';
import { ErrorState, LoadingState, Screen } from '@/components/ui';
import { useAccounts } from '@/features/accounts';
import { findBudgetFor, useBudgets } from '@/features/budgets';
import { XP_PER_TRANSACTION } from '@/features/gamification';
import { TransactionForm } from '@/features/transactions';

/**
 * Composes three features: the form (transactions) needs this month's budget
 * (budgets) and shows the XP reward (gamification). The composition lives here
 * so those features don't import each other.
 */
const AddTransactionScreen = ({ navigation, route }: AppScreenProps<'AddTransaction'>) => {
  const accounts = useAccounts();
  const budgets = useBudgets();

  if (accounts.isLoading || budgets.isLoading) return <LoadingState />;
  if (accounts.isError || budgets.isError) {
    return (
      <ErrorState
        error={accounts.error ?? budgets.error}
        onRetry={() => {
          accounts.refetch();
          budgets.refetch();
        }}
      />
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen edges={['bottom']}>
        <TransactionForm
          budget={budgets.data ? findBudgetFor(budgets.data, new Date()) : undefined}
          xpReward={XP_PER_TRANSACTION}
          defaultType={route.params?.type}
          onSaved={() => navigation.goBack()}
        />
      </Screen>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
});

export default AddTransactionScreen;
