import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Budget } from '@/api/types';
import { AppText, Badge, Card, Money } from '@/components/ui';
import { formatMonth } from '@/lib/format';

export interface BudgetSummaryCardProps {
  budget: Budget;
  expanded: boolean;
  onToggle: () => void;
}

const BudgetItems = ({ budget }: { budget: Budget }) => (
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

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <View style={styles.between}>
    <AppText variant="caption" color="mutedForeground">
      {label}
    </AppText>
    {children}
  </View>
);

/** One month's totals; tap to show its income and expense items. */
export const BudgetSummaryCard = ({ budget: b, expanded, onToggle }: BudgetSummaryCardProps) => (
  <Card>
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded }}
      onPress={onToggle}
      style={styles.gap}>
      <View style={styles.between}>
        <AppText variant="heading">{formatMonth(b.year, b.month)}</AppText>
        <Badge tone={b.netSavings >= 0 ? 'income' : 'expense'} label={`${b.savingsRate}% saved`} />
      </View>
      <Row label="Income">
        <Money amount={b.totalIncome} color="income" />
      </Row>
      <Row label="Expenses">
        <Money amount={b.totalExpense} color="expense" />
      </Row>
      <Row label="Net savings">
        <Money amount={b.netSavings} color="savings" />
      </Row>
    </Pressable>
    {expanded ? <BudgetItems budget={b} /> : null}
  </Card>
);

const styles = StyleSheet.create({
  gap: { gap: 8 },
  items: { gap: 8, marginTop: 12 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
});
