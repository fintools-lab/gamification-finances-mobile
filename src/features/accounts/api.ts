import { apiData } from '../../api/client';
import type { Account } from '../../api/types';

export const accountsApi = {
  list: () => apiData<Account[]>('/accounts'),
};
