import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, PiggyBank, Receipt, Target, User, type LucideIcon } from 'lucide-react-native';
import React from 'react';

import { BudgetsScreen } from '../screens/BudgetsScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { GoalsScreen } from '../screens/GoalsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { TransactionsScreen } from '../screens/TransactionsScreen';
import { useTheme } from '../theme';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const ICONS: Record<keyof MainTabParamList, LucideIcon> = {
  Dashboard: Home,
  Transactions: Receipt,
  Budgets: PiggyBank,
  Goals: Target,
  Profile: User,
};

const TabIcon = ({
  name,
  color,
  size,
}: {
  name: keyof MainTabParamList;
  color: string;
  size: number;
}) => {
  const Icon = ICONS[name];
  return <Icon color={color} size={size} />;
};

/** Defined outside render so React keeps a stable component type. */
const tabBarIconFor =
  (name: keyof MainTabParamList) =>
  ({ color, size }: { color: string; size: number }) =>
    <TabIcon name={name} color={color} size={size} />;

export const MainTabs = () => {
  const { colors, fonts } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11 },
        tabBarButtonTestID: `tab-${route.name}`,
        tabBarIcon: tabBarIconFor(route.name),
      })}>
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="Transactions" component={TransactionsScreen} />
      <Tab.Screen name="Budgets" component={BudgetsScreen} />
      <Tab.Screen name="Goals" component={GoalsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};
