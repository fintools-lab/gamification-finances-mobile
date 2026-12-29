/**
 * API types. Routes in the OpenAPI contract use the generated models
 * (src/api/generated/models); the rest are mirrored by hand from
 * api-gamification-finances until their routes land in the spec
 * (`TODO(openapi)`). Amounts are MXN floats; the API stores cents internally
 * and converts on the way out.
 */

/** Standard envelope: `{ success, message, data }`. */
export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

// ── Auth / users ────────────────────────────────────────────────────────────
// Generated from the OpenAPI contract (`pnpm api:gen`); re-exported here so
// the rest of the app keeps importing types from one place.

export type {
  LoginRequest,
  LoginResponse,
  UserBasicInfo as SessionUser,
  UserProfile,
} from './generated/models';
export type { UserBasicInfoRole as UserRole } from './generated/models';

// ── Accounts ────────────────────────────────────────────────────────────────

export type AccountType = 'checking' | 'savings' | 'credit_card' | 'vales';

export interface Account {
  id: string;
  userId: string;
  name: string;
  type: AccountType;
  balance: number;
  currency: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ── Transactions ────────────────────────────────────────────────────────────

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  userId: string;
  accountId: string;
  budgetId: string | null;
  /** ISO 8601 */
  date: string;
  amount: number;
  vendor: string;
  description: string | null;
  type: TransactionType;
  incomeItemId: string | null;
  expenseItemId: string | null;
  installmentCurrent: number | null;
  installmentTotal: number | null;
  createdAt: string;
  updatedAt: string;
  account?: Pick<Account, 'id' | 'name' | 'type' | 'currency'>;
  /** Budget months are 0-based (0 = January), like JS Date. */
  budget?: { id: string; year: number; month: number } | null;
}

export interface TransactionQuery {
  type?: TransactionType;
  budgetId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface TransactionListResponse {
  success: boolean;
  data: Transaction[];
  pagination: Pagination;
  totals: { income: number; expense: number; savings: number; count: number };
}

/** POST /transactions body. `budgetId` and `accountId` are required UUIDs. */
export interface CreateTransactionRequest {
  budgetId: string;
  accountId: string;
  date: string;
  amount: number;
  vendor: string;
  type: TransactionType;
  description?: string;
}

/** GET /transactions/summary and /transactions/monthly/:year/:month (1-based month). */
export interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  incomeCount: number;
  expenseCount: number;
  netBalance: number;
}

// ── Budgets ─────────────────────────────────────────────────────────────────

export type IncomeType = 'Debit Card' | 'Cash' | 'Vales' | 'Transfer' | 'Check' | 'Other';
export type ExpenseType = 'Fixed' | 'Variable';

export interface IncomeItem {
  id: string;
  budgetId: string;
  accountId: string;
  description: string;
  amount: number;
  type: IncomeType;
}

export interface ExpenseItem {
  id: string;
  budgetId: string;
  description: string;
  amount: number;
  type: ExpenseType;
}

/** GET /budgets — each budget comes with its items and computed totals. */
export interface Budget {
  id: string;
  userId: string;
  year: number;
  /** 0-based (0 = January). */
  month: number;
  incomeItems: IncomeItem[];
  expenseItems: ExpenseItem[];
  totalIncome: number;
  totalExpense: number;
  netSavings: number;
  /** Percentage, 0–100. */
  savingsRate: number;
  createdAt: string;
  updatedAt: string;
}
