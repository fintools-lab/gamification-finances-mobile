import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/api/query-keys';

import { accountsApi } from './accountFetchers';

export const useAccounts = () =>
  useQuery({ queryKey: queryKeys.accounts.list(), queryFn: accountsApi.list });
