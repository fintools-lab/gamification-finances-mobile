import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/api/query-keys';
import { budgetsApi } from './budgetFetchers';

export const useBudgets = () => useQuery({ queryKey: queryKeys.budgets, queryFn: budgetsApi.list });
