import { apiData } from '../../api/client';
import type { Budget } from '../../api/types';

export const budgetsApi = {
  /** Newest first (API orders by year desc, month desc). */
  list: () => apiData<Budget[]>('/budgets'),
};
