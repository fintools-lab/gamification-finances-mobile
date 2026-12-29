import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import type { Budget, TransactionType } from '@/api/types';
import { AppText, Button, SegmentedControl, TextField } from '@/components/ui';
import { useAccounts } from '@/features/accounts';
import { formatMonth, toIsoDate } from '@/lib/format';
import { useTheme } from '@/shared/theme';
import { toUserMessage } from '@/shared/errors';

import { useCreateTransaction } from '../api/transactionQueries';
import {
  parseAmount,
  transactionFormSchema,
  type TransactionForm as TransactionValues,
} from '../model/transactionSchema';

export interface TransactionFormProps {
  /** This month's budget; the API logs every transaction against one. */
  budget: Budget | undefined;
  /** XP shown in the hint ("+10 XP"). Passed in so this feature doesn't depend on gamification. */
  xpReward: number;
  defaultType?: TransactionType;
  onSaved: () => void;
}

/** Log an income or expense for today against this month's budget. */
export const TransactionForm = ({
  budget,
  xpReward,
  defaultType = 'expense',
  onSaved,
}: TransactionFormProps) => {
  const { colors } = useTheme();
  const accounts = useAccounts();
  const create = useCreateTransaction();

  const { control, handleSubmit, setValue, getValues } = useForm<TransactionValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: { type: defaultType, amount: '', vendor: '', accountId: '', description: '' },
  });

  // Pre-select the first account once accounts load.
  useEffect(() => {
    const first = accounts.data?.[0];
    if (first && !getValues('accountId')) setValue('accountId', first.id);
  }, [accounts.data, getValues, setValue]);

  const handleSave = () => {
    handleSubmit(values => {
      if (!budget) return;
      create.mutate(
        {
          budgetId: budget.id,
          accountId: values.accountId,
          type: values.type,
          amount: parseAmount(values.amount),
          vendor: values.vendor,
          description: values.description || undefined,
          date: toIsoDate(new Date()),
        },
        { onSuccess: onSaved },
      );
    })();
  };

  return (
    <>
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
            )} budget · +${xpReward} XP`
          : 'There is no budget for this month yet. Create one in the web app first.'}
      </AppText>
      {create.isError ? (
        <AppText color="errorText" accessibilityRole="alert">
          {toUserMessage(create.error)}
        </AppText>
      ) : null}
      <Button
        label="Save transaction"
        onPress={handleSave}
        loading={create.isPending}
        disabled={!budget}
        testID="tx-submit"
      />
    </>
  );
};

const styles = StyleSheet.create({
  gap: { gap: 6 },
});
