import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Card, Money, ProgressBar } from '@/components/ui';
import { useTheme } from '@/shared/theme';

import { useCurrentBudget } from '../hooks/useCurrentBudget';
import { usageTone } from '../model/budgetUsage';

/** Compact "spent of planned" card for the dashboard. Hidden without a budget. */
export const MonthlyBudgetCard = () => {
  const { colors } = useTheme();
  const { usage } = useCurrentBudget();
  if (!usage) return null;
  return (
    <Card title="Monthly budget">
      <View style={styles.gap}>
        <View style={styles.between}>
          <Money amount={usage.spent} />
          <AppText color="mutedForeground">
            of <Money amount={usage.planned} color="mutedForeground" />
          </AppText>
        </View>
        <ProgressBar
          percent={usage.percent}
          color={colors[usageTone(usage)]}
          accessibilityLabel="Budget used"
        />
        <AppText variant="caption" color={usage.over ? 'expense' : 'mutedForeground'}>
          {usage.over
            ? 'Over budget — time for a no-spend day?'
            : `${Math.round(usage.percent)}% used`}
        </AppText>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  gap: { gap: 8 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
});
