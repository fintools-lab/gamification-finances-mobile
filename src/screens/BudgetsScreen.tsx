import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Budget } from '../api/types';
import {
  AppText,
  Badge,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  Money,
  ProgressBar,
  Screen,
} from '../components';
import { budgetUsage, findBudgetFor, useBudgets } from '../features/budgets';
import { useMonthlySummary } from '../features/transactions';
import { useTheme } from '../theme';
import { formatMonth } from '../utils/format';

const ItemList = ({ budget }: { budget: Budget }) => (
  <View style={styles.items}>
    {budget.incomeItems.map(i => (
      <View key={i.id} style={styles.between}>
        <AppText>{i.description}</AppText>
        <Money amount={i.amount} color="income" />
      </View>
    ))}
    {budget.expenseItems.map(i => (
      <View key={i.id} style={styles.between}>
        <AppText>
          {i.description}{' '}
          <AppText variant="caption" color="mutedForeground">
            · {i.type}
          </AppText>
        </AppText>
        <Money amount={-i.amount} color="expense" />
      </View>
    ))}
  </View>
);

export const BudgetsScreen = () => {
  const { colors } = useTheme();
  const today = new Date();
  const budgets = useBudgets();
  const monthly = useMonthlySummary(today.getFullYear(), today.getMonth());
  const [open, setOpen] = useState<string | null>(null);

  const current = budgets.data ? findBudgetFor(budgets.data, today) : undefined;
  const usage = current ? budgetUsage(current, monthly.data?.totalExpense ?? 0) : undefined;

  return (
    <Screen
      title="Budgets"
      subtitle="Plan the month, then beat it."
      onRefresh={() => {
        budgets.refetch();
        monthly.refetch();
      }}
      refreshing={budgets.isRefetching}>
      {budgets.isLoading ? <LoadingState /> : null}
      {budgets.isError ? <ErrorState error={budgets.error} onRetry={budgets.refetch} /> : null}
      {budgets.data && budgets.data.length === 0 ? (
        <EmptyState
          emoji="🗓️"
          title="No budgets yet"
          message="Create your first monthly budget in the web app."
        />
      ) : null}

      {current && usage ? (
        <Card
          title={`This month · ${formatMonth(current.year, current.month)}`}
          testID="budget-current">
          <View style={styles.gap}>
            <View style={styles.between}>
              <AppText color="mutedForeground">Spent</AppText>
              <Money amount={usage.spent} color={usage.over ? 'expense' : 'foreground'} />
            </View>
            <ProgressBar
              percent={usage.percent}
              color={
                usage.over ? colors.expense : usage.percent > 80 ? colors.warning : colors.income
              }
              accessibilityLabel="Budget used"
            />
            <View style={styles.between}>
              <AppText variant="caption" color="mutedForeground">
                Planned <Money amount={usage.planned} color="mutedForeground" />
              </AppText>
              <AppText variant="caption" color={usage.remaining < 0 ? 'expense' : 'income'}>
                {usage.remaining < 0 ? 'Over by ' : 'Left '}
                <Money
                  amount={Math.abs(usage.remaining)}
                  color={usage.remaining < 0 ? 'expense' : 'income'}
                />
              </AppText>
            </View>
            {current.savingsRate >= 20 ? (
              <Badge tone="income" label={`🐷 ${current.savingsRate}% planned savings`} />
            ) : null}
          </View>
        </Card>
      ) : null}

      {budgets.data?.map(b => (
        <Card key={b.id}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: open === b.id }}
            onPress={() => setOpen(open === b.id ? null : b.id)}
            style={styles.gap}>
            <View style={styles.between}>
              <AppText variant="heading">{formatMonth(b.year, b.month)}</AppText>
              <Badge
                tone={b.netSavings >= 0 ? 'income' : 'expense'}
                label={`${b.savingsRate}% saved`}
              />
            </View>
            <View style={styles.between}>
              <AppText variant="caption" color="mutedForeground">
                Income
              </AppText>
              <Money amount={b.totalIncome} color="income" />
            </View>
            <View style={styles.between}>
              <AppText variant="caption" color="mutedForeground">
                Expenses
              </AppText>
              <Money amount={b.totalExpense} color="expense" />
            </View>
            <View style={styles.between}>
              <AppText variant="caption" color="mutedForeground">
                Net savings
              </AppText>
              <Money amount={b.netSavings} color="savings" />
            </View>
          </Pressable>
          {open === b.id ? <ItemList budget={b} /> : null}
        </Card>
      ))}
    </Screen>
  );
};

const styles = StyleSheet.create({
  gap: { gap: 8 },
  items: { gap: 8, marginTop: 12 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
});
