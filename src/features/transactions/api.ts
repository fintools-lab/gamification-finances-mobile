import { apiData, apiRequest } from '../../api/client';
import type {
  CreateTransactionRequest,
  FinancialSummary,
  Transaction,
  TransactionListResponse,
  TransactionQuery,
} from '../../api/types';

export const transactionsApi = {
  list: (query: TransactionQuery = {}) =>
    apiRequest<TransactionListResponse>('/transactions', { query: { ...query } }),
  create: (body: CreateTransactionRequest) =>
    apiData<Transaction>('/transactions', { method: 'POST', body }),
  /** All-time totals. */
  summary: () => apiData<FinancialSummary>('/transactions/summary'),
  /** `month` is 0-based here; the endpoint wants 1–12. */
  monthly: (year: number, month: number) =>
    apiData<FinancialSummary>(`/transactions/monthly/${year}/${month + 1}`),
};
