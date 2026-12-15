import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '../../api/queryKeys';
import { budgetsApi } from './api';

export const useBudgets = () => useQuery({ queryKey: queryKeys.budgets, queryFn: budgetsApi.list });
