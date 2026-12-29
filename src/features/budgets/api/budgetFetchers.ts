import { apiData } from '@/api/legacy-client';
import type { Budget } from '@/api/types';

// TODO(openapi): GET /budgets is missing from the backend spec.
export const budgetsApi = {
  /** Newest first (API orders by year desc, month desc). */
  list: () => apiData<Budget[]>('/budgets'),
};
