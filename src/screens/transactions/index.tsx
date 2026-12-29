import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { TabScreenProps } from '@/app/navigation/types';
import { TransactionFeed } from '@/features/transactions';
import { useTheme } from '@/shared/theme';

const TransactionsScreen = ({ navigation }: TabScreenProps<'Transactions'>) => {
  const { colors } = useTheme();
  return (
    <SafeAreaView edges={['top']} style={[styles.flex, { backgroundColor: colors.background }]}>
      <TransactionFeed onAdd={() => navigation.navigate('AddTransaction')} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
});

export default TransactionsScreen;
