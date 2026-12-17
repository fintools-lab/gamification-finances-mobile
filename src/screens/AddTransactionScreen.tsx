import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { errorMessage } from '../api/errors';
import {
  AppText,
  Button,
  ErrorState,
  LoadingState,
  Screen,
  SegmentedControl,
  TextField,
} from '../components';
import { useAccounts } from '../features/accounts';
import { findBudgetFor, useBudgets } from '../features/budgets';
import { XP_PER_TRANSACTION } from '../features/gamification';
import {
  parseAmount,
  transactionFormSchema,
  useCreateTransaction,
  type TransactionForm,
} from '../features/transactions';
import type { AppScreenProps } from '../navigation/types';
import { useTheme } from '../theme';
import { formatMonth, toIsoDate } from '../utils/format';

export const AddTransactionScreen = ({ navigation, route }: AppScreenProps<'AddTransaction'>) => {
  const { colors } = useTheme();
  const accounts = useAccounts();
  const budgets = useBudgets();
  const create = useCreateTransaction();

  const today = new Date();
  // The API requires a budget: transactions are logged against this month's.
  const budget = budgets.data ? findBudgetFor(budgets.data, today) : undefined;

  const { control, handleSubmit, setValue, getValues } = useForm<TransactionForm>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      type: route.params?.type ?? 'expense',
      amount: '',
      vendor: '',
      accountId: '',
      description: '',
    },
  });

  useEffect(() => {
    const first = accounts.data?.[0];
    if (first && !getValues('accountId')) setValue('accountId', first.id);
  }, [accounts.data, getValues, setValue]);

  const submit = handleSubmit(values => {
    if (!budget) return;
    create.mutate(
      {
        budgetId: budget.id,
        accountId: values.accountId,
        type: values.type,
        amount: parseAmount(values.amount),
        vendor: values.vendor,
        description: values.description || undefined,
        date: toIsoDate(today),
      },
      { onSuccess: () => navigation.goBack() },
    );
  });
  const onSubmit = () => {
    submit();
  };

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
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <SegmentedControl
              accessibilityLabel="Transaction type"
              value={field.value}
              onChange={field.onChange}
              options={[
                { value: 'expense', label: 'Expense', color: colors.expense },
                { value: 'income', label: 'Income', color: colors.income },
              ]}
            />
          )}
        />
        <Controller
          control={control}
          name="amount"
          render={({ field, fieldState }) => (
            <TextField
              label="Amount (MXN)"
              placeholder="0.00"
              keyboardType="decimal-pad"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              testID="tx-amount"
            />
          )}
        />
        <Controller
          control={control}
          name="vendor"
          render={({ field, fieldState }) => (
            <TextField
              label="Vendor"
              placeholder="e.g. Walmart, Uber, Salario"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              testID="tx-vendor"
            />
          )}
        />
        <Controller
          control={control}
          name="accountId"
          render={({ field, fieldState }) => (
            <View style={styles.gap}>
              <AppText variant="label" color="mutedForeground">
                Account
              </AppText>
              <SegmentedControl
                accessibilityLabel="Account"
                value={field.value}
                onChange={field.onChange}
                options={(accounts.data ?? []).map(a => ({ value: a.id, label: a.name }))}
              />
              {fieldState.error ? (
                <AppText variant="caption" color="errorText">
                  {fieldState.error.message}
                </AppText>
              ) : null}
            </View>
          )}
        />
        <Controller
          control={control}
          name="description"
          render={({ field, fieldState }) => (
            <TextField
              label="Note (optional)"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              multiline
            />
          )}
        />

        <AppText variant="caption" color="mutedForeground">
          {budget
            ? `Logged today against your ${formatMonth(
                budget.year,
                budget.month,
              )} budget · +${XP_PER_TRANSACTION} XP`
            : 'There is no budget for this month yet. Create one in the web app first.'}
        </AppText>
        {create.isError ? (
          <AppText color="errorText" accessibilityRole="alert">
            {errorMessage(create.error)}
          </AppText>
        ) : null}
        <Button
          label="Save transaction"
          onPress={onSubmit}
          loading={create.isPending}
          disabled={!budget}
          testID="tx-submit"
        />
      </Screen>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap: { gap: 6 },
});
