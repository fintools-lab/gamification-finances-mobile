import React from 'react';
import { StyleSheet, View } from 'react-native';

import { StatTile } from '@/components/ui';

import { useMonthlySummary } from '../api/transactionQueries';

/** Income and spending so far this month, side by side. */
export const MonthTotals = ({ today = new Date() }: { today?: Date }) => {
  const monthly = useMonthlySummary(today.getFullYear(), today.getMonth());
  return (
    <View style={styles.row}>
      <StatTile label="Income this month" amount={monthly.data?.totalIncome ?? 0} color="income" />
      <StatTile label="Spent this month" amount={monthly.data?.totalExpense ?? 0} color="expense" />
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
});
