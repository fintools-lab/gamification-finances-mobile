import { ArrowDownLeft, ArrowUpRight } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import type { Transaction } from '../api/types';
import { useTheme } from '../theme';
import { formatRelativeDay } from '../utils/format';
import { AppText } from './AppText';
import { Money } from './Money';

export const TransactionRow = ({ tx }: { tx: Transaction }) => {
  const { colors, radius } = useTheme();
  const income = tx.type === 'income';
  const tone = income ? colors.income : colors.expense;
  const Icon = income ? ArrowDownLeft : ArrowUpRight;
  return (
    <View style={styles.row} testID={`tx-${tx.id}`}>
      <View
        style={[
          styles.icon,
          {
            backgroundColor: income ? colors.incomeSubtle : colors.expenseSubtle,
            borderRadius: radius.lg,
          },
        ]}>
        <Icon size={18} color={tone} />
      </View>
      <View style={styles.body}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {tx.vendor}
        </AppText>
        <AppText variant="caption" color="mutedForeground" numberOfLines={1}>
          {formatRelativeDay(tx.date)}
          {tx.account ? ` · ${tx.account.name}` : ''}
        </AppText>
      </View>
      <Money
        amount={income ? tx.amount : -tx.amount}
        signed
        color={income ? 'income' : 'expense'}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  icon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 2 },
});
