import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Badge, Card, Money, ProgressBar } from '@/components/ui';
import { formatMonth } from '@/lib/format';
import { useTheme } from '@/shared/theme';

import { useCurrentBudget } from '../hooks/useCurrentBudget';
import { usageTone } from '../model/budgetUsage';

/** This month in detail: spent, planned, what's left. Hidden without a budget. */
export const CurrentBudgetCard = () => {
  const { colors } = useTheme();
  const { budget, usage } = useCurrentBudget();
  if (!budget || !usage) return null;
  const overspent = usage.remaining < 0;
  return (
    <Card title={`This month · ${formatMonth(budget.year, budget.month)}`} testID="budget-current">
      <View style={styles.gap}>
        <View style={styles.between}>
          <AppText color="mutedForeground">Spent</AppText>
          <Money amount={usage.spent} color={usage.over ? 'expense' : 'foreground'} />
        </View>
        <ProgressBar
          percent={usage.percent}
          color={colors[usageTone(usage)]}
          accessibilityLabel="Budget used"
        />
        <View style={styles.between}>
          <AppText variant="caption" color="mutedForeground">
            Planned <Money amount={usage.planned} color="mutedForeground" />
          </AppText>
          <AppText variant="caption" color={overspent ? 'expense' : 'income'}>
            {overspent ? 'Over by ' : 'Left '}
            <Money amount={Math.abs(usage.remaining)} color={overspent ? 'expense' : 'income'} />
          </AppText>
        </View>
        {budget.savingsRate >= 20 ? (
          <Badge tone="income" label={`🐷 ${budget.savingsRate}% planned savings`} />
        ) : null}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  gap: { gap: 8 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
});
