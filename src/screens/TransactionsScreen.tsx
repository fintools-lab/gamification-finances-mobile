import { Plus } from 'lucide-react-native';
import React, { useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { TransactionType } from '../api/types';
import {
  AppText,
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
  SegmentedControl,
  StatTile,
  TransactionRow,
} from '../components';
import { useTransactions } from '../features/transactions';
import type { TabScreenProps } from '../navigation/types';
import { useTheme } from '../theme';

type Filter = 'all' | TransactionType;

const Separator = () => {
  const { colors } = useTheme();
  return <View style={[styles.sep, { backgroundColor: colors.border }]} />;
};

export const TransactionsScreen = ({ navigation }: TabScreenProps<'Transactions'>) => {
  const { colors, spacing } = useTheme();
  const [filter, setFilter] = useState<Filter>('all');
  const query = { page: 1, limit: 50, type: filter === 'all' ? undefined : filter };
  const list = useTransactions(query);

  const header = (
    <View style={{ gap: spacing.gutter, marginBottom: spacing.sm }}>
      <View style={styles.between}>
        <AppText variant="title" accessibilityRole="header">
          Transactions
        </AppText>
        <Button
          label="Add"
          icon={<Plus color={colors.primaryForeground} size={18} />}
          onPress={() => navigation.navigate('AddTransaction')}
          testID="transactions-add"
        />
      </View>
      <SegmentedControl<Filter>
        accessibilityLabel="Filter by type"
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: 'All' },
          { value: 'income', label: 'Income', color: colors.income },
          { value: 'expense', label: 'Expenses', color: colors.expense },
        ]}
      />
      {list.data ? (
        <View style={styles.row}>
          <StatTile label="Income" amount={list.data.totals.income} color="income" />
          <StatTile label="Expenses" amount={list.data.totals.expense} color="expense" />
        </View>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.flex, { backgroundColor: colors.background }]}>
      <FlatList
        testID="transactions-list"
        data={list.data?.data ?? []}
        keyExtractor={tx => tx.id}
        renderItem={({ item }) => <TransactionRow tx={item} />}
        ItemSeparatorComponent={Separator}
        ListHeaderComponent={header}
        ListEmptyComponent={
          list.isLoading ? (
            <LoadingState />
          ) : list.isError ? (
            <ErrorState error={list.error} onRetry={list.refetch} />
          ) : (
            <EmptyState title="Nothing here yet" message="Tap Add to log a transaction." />
          )
        }
        contentContainerStyle={{ padding: spacing.lg }}
        refreshControl={
          <RefreshControl
            refreshing={list.isRefetching}
            onRefresh={() => {
              list.refetch();
            }}
            tintColor={colors.primary}
          />
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  row: { flexDirection: 'row', gap: 12 },
  sep: { height: StyleSheet.hairlineWidth },
});
