import { Plus } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';

import type { TabScreenProps } from '@/app/navigation/types';
import { Card, Screen } from '@/components/ui';
import { BalanceCard } from '@/features/accounts';
import { useAuthStore, useSessionUser } from '@/features/auth';
import { MonthlyBudgetCard } from '@/features/budgets';
import { ProgressSummary } from '@/features/gamification';
import { MonthTotals, RecentActivityCard } from '@/features/transactions';
import { MONTHS } from '@/lib/format';
import { useRefreshAll } from '@/shared/hooks/useRefreshAll';
import { useTheme } from '@/shared/theme';

const DashboardScreen = ({ navigation }: TabScreenProps<'Dashboard'>) => {
  const { colors } = useTheme();
  const today = new Date();
  const me = useSessionUser();
  const loginUser = useAuthStore(s => s.user);
  const { refreshing, refresh } = useRefreshAll();
  const name = me.data?.name ?? loginUser?.name;

  return (
    <Screen
      title={name ? `Hi, ${name.split(' ')[0]} 👋` : 'Welcome back 👋'}
      subtitle={`${MONTHS[today.getMonth()]} ${today.getFullYear()} — your financial snapshot`}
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
      <BalanceCard />
      <Card testID="dashboard-progress">
        <ProgressSummary showTotalXp />
      </Card>
      <MonthTotals today={today} />
      <MonthlyBudgetCard />
      <RecentActivityCard onSeeAll={() => navigation.navigate('Transactions')} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  fab: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});

export default DashboardScreen;
