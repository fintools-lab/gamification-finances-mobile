import type { LinkingOptions } from '@react-navigation/native';

import type { AppStackParamList } from './types';

/**
 * Deep links, e.g. `gamificationfinances://transactions/new`.
 * Only the signed-in stack is linkable; signed-out users land on Login.
 *   iOS:     xcrun simctl openurl booted gamificationfinances://budgets
 *   Android: adb shell am start -a android.intent.action.VIEW -d gamificationfinances://budgets
 */
export const linking: LinkingOptions<AppStackParamList> = {
  prefixes: ['gamificationfinances://'],
  config: {
    screens: {
      Tabs: {
        screens: {
          Dashboard: 'dashboard',
          Transactions: 'transactions',
          Budgets: 'budgets',
          Goals: 'goals',
          Profile: 'profile',
        },
      },
      AddTransaction: 'transactions/new',
    },
  },
};
