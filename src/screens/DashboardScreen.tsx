import { Plus } from 'lucide-react-native';
import { LevelBadge, StreakFlame, XpBar } from '@fintools-lab/ui-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  AppText,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  Money,
  ProgressBar,
  Screen,
  StatTile,
  TransactionRow,
} from '../components';
import { totalBalance, useAccounts } from '../features/accounts';
import { useSessionUser } from '../features/auth';
import { budgetUsage, findBudgetFor, useBudgets } from '../features/budgets';
import { usePlayerProgress } from '../features/gamification';
import { useMonthlySummary, useRecentTransactions } from '../features/transactions';
import { useRefreshAll } from '../hooks/useRefreshAll';
import type { TabScreenProps } from '../navigation/types';
import { useAuthStore } from '../store/authStore';
import { useTheme } from '../theme';
import { MONTHS } from '../utils/format';

export const DashboardScreen = ({ navigation }: TabScreenProps<'Dashboard'>) => {
  const { colors } = useTheme();
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  const me = useSessionUser();
  const loginUser = useAuthStore(s => s.user);
  const accounts = useAccounts();
  const monthly = useMonthlySummary(year, month);
  const recent = useRecentTransactions(5);
  const budgets = useBudgets();
  const { progress } = usePlayerProgress();
  const { refreshing, refresh } = useRefreshAll();

  const name = me.data?.name ?? loginUser?.name;
  const budget = budgets.data ? findBudgetFor(budgets.data, today) : undefined;
  const usage = budget ? budgetUsage(budget, monthly.data?.totalExpense ?? 0) : undefined;

  return (
    <Screen
      title={name ? `Hi, ${name.split(' ')[0]} 👋` : 'Welcome back 👋'}
      subtitle={`${MONTHS[month]} ${year} — your financial snapshot`}
      onRefresh={refresh}
      refreshing={refreshing}
      headerRight={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log transaction"
          testID="dashboard-add"
          onPress={() => navigation.navigate('AddTransaction')}
          style={[styles.fab, { backgroundColor: colors.primary }]}>
          <Plus color={colors.primaryForeground} size={22} />
        </Pressable>
      }>
      <Card testID="dashboard-balance">
        <AppText variant="label" color="mutedForeground">
          Total balance
        </AppText>
        {accounts.isLoading ? (
          <LoadingState />
        ) : accounts.isError ? (
          <ErrorState error={accounts.error} onRetry={accounts.refetch} />
        ) : (
          <Money amount={totalBalance(accounts.data ?? [])} variant="moneyLg" />
        )}
        <AppText variant="caption" color="mutedForeground">
          across {accounts.data?.length ?? 0} accounts
        </AppText>
      </Card>

      <Card testID="dashboard-progress">
        <View style={styles.badges}>
          <LevelBadge level={progress.level} />
          <StreakFlame days={progress.streak} atRisk={progress.streakAtRisk} size="sm" />
        </View>
        <View style={styles.gap}>
          <XpBar
            current={progress.xpIntoLevel}
            max={progress.xpForNextLevel}
            level={progress.level}
          />
          <AppText variant="caption" color="mutedForeground">
            {progress.totalXp} XP total · +10 XP per transaction you log
          </AppText>
        </View>
      </Card>

      <View style={styles.row}>
        <StatTile
          label="Income this month"
          amount={monthly.data?.totalIncome ?? 0}
          color="income"
        />
        <StatTile
          label="Spent this month"
          amount={monthly.data?.totalExpense ?? 0}
          color="expense"
        />
      </View>

      {usage ? (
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
              color={
                usage.over ? colors.expense : usage.percent > 80 ? colors.warning : colors.income
              }
              accessibilityLabel="Budget used"
            />
            <AppText variant="caption" color={usage.over ? 'expense' : 'mutedForeground'}>
              {usage.over
                ? 'Over budget — time for a no-spend day?'
                : `${Math.round(usage.percent)}% used`}
            </AppText>
          </View>
        </Card>
      ) : null}

      <Card
        title="Recent activity"
        action={
          <Pressable accessibilityRole="link" onPress={() => navigation.navigate('Transactions')}>
            <AppText variant="label" color="primary">
              See all
            </AppText>
          </Pressable>
        }>
        {recent.isLoading ? (
          <LoadingState />
        ) : recent.isError ? (
          <ErrorState error={recent.error} onRetry={recent.refetch} />
        ) : recent.data?.data.length ? (
          recent.data.data.map(tx => <TransactionRow key={tx.id} tx={tx} />)
        ) : (
          <EmptyState title="No transactions yet" message="Log your first one to earn XP." />
        )}
      </Card>
    </Screen>
  );
};

const styles = StyleSheet.create({
  fab: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  badges: { flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  gap: { gap: 8 },
  row: { flexDirection: 'row', gap: 12 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
});
