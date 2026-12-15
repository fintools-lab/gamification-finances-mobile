import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '../../api/queryKeys';
import type { Account } from '../../api/types';
import { accountsApi } from './api';

export const useAccounts = () =>
  useQuery({ queryKey: queryKeys.accounts, queryFn: accountsApi.list });

/** Net worth across active accounts (credit cards carry negative balances). */
export const totalBalance = (accounts: Account[]): number =>
  accounts.filter(a => a.isActive).reduce((sum, a) => sum + a.balance, 0);

export const ACCOUNT_TYPE_LABELS: Record<Account['type'], string> = {
  checking: 'Checking',
  savings: 'Savings',
  credit_card: 'Credit card',
  vales: 'Vales',
};
