import { apiData } from '@/api/legacy-client';
import type { Account } from '@/api/types';

// TODO(openapi): GET /accounts is missing from the backend spec.
export const accountsApi = {
  list: () => apiData<Account[]>('/accounts'),
};
