import { AppError } from '@/shared/errors';
import type {
  CreateTransactionRequest,
  FinancialSummary,
  Transaction,
  TransactionType,
} from '@/api/types';
import { mockAccounts, mockBudgets, mockTransactions, mockUser } from './data';

/**
 * In-memory stand-in for api-gamification-finances, used when
 * USE_MOCKS=true. It answers the same paths with the same JSON shapes, so
 * features and screens don't know whether they're talking to a mock.
 * State lives for the app session (adding a transaction sticks until reload).
 */

const MOCK_TOKEN = 'mock-jwt-token';
let latencyMs = 300;
/** Tests set this to 0. */
export const setMockLatency = (ms: number) => {
  latencyMs = ms;
};

const db = {
  transactions: [...mockTransactions],
  accounts: mockAccounts.map(a => ({ ...a })),
};

/** Restore the seed data (tests). */
export const resetMockDb = () => {
  db.transactions = [...mockTransactions];
  db.accounts = mockAccounts.map(a => ({ ...a }));
};

interface MockRequest {
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  token: string | null;
}

const ok = <T>(data: T, message = 'OK') => ({ success: true, message, data });

const requireAuth = (req: MockRequest) => {
  if (!req.token) {
    throw new AppError({ status: 401, code: 'NO_TOKEN', message: 'Access token required' });
  }
};

const summarize = (txs: Transaction[]): FinancialSummary => {
  const income = txs.filter(t => t.type === 'income');
  const expense = txs.filter(t => t.type === 'expense');
  const totalIncome = income.reduce((s, t) => s + t.amount, 0);
  const totalExpense = expense.reduce((s, t) => s + t.amount, 0);
  return {
    totalIncome,
    totalExpense,
    incomeCount: income.length,
    expenseCount: expense.length,
    netBalance: totalIncome - totalExpense,
  };
};

const sortedTransactions = () => [...db.transactions].sort((a, b) => b.date.localeCompare(a.date));

type Handler = (req: MockRequest, params: string[]) => unknown;

const routes: Array<[method: string, pattern: RegExp, handler: Handler]> = [
  [
    'POST',
    /^\/auth\/login$/,
    req => {
      const { email, password } = (req.body ?? {}) as { email?: string; password?: string };
      if (!email || !password) {
        throw new AppError({
          status: 400,
          code: 'VALIDATION_ERROR',
          message: 'Email and password are required',
        });
      }
      if (password === 'wrong-password') {
        throw new AppError({
          status: 401,
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password',
        });
      }
      return {
        success: true,
        message: 'Login successful',
        token: MOCK_TOKEN,
        expiresIn: 86400,
        user: { id: mockUser.id, email, name: mockUser.name, role: mockUser.role },
      };
    },
  ],
  ['POST', /^\/auth\/logout$/, () => ({ success: true, message: 'Logged out successfully' })],
  [
    'GET',
    /^\/auth\/me$/,
    req => {
      requireAuth(req);
      return { success: true, ...mockUser };
    },
  ],
  [
    'GET',
    /^\/accounts$/,
    req => {
      requireAuth(req);
      return ok(db.accounts);
    },
  ],
  [
    'GET',
    /^\/budgets$/,
    req => {
      requireAuth(req);
      return ok(mockBudgets);
    },
  ],
  [
    'GET',
    /^\/transactions\/summary$/,
    req => {
      requireAuth(req);
      return ok(summarize(db.transactions));
    },
  ],
  [
    'GET',
    /^\/transactions\/monthly\/(\d+)\/(\d+)$/,
    (req, [year, month]) => {
      requireAuth(req);
      const y = Number(year);
      const m = Number(month) - 1; // path is 1-based
      const txs = db.transactions.filter(t => {
        const d = new Date(t.date);
        return d.getFullYear() === y && d.getMonth() === m;
      });
      return ok({ year: y, month: Number(month), ...summarize(txs) });
    },
  ],
  [
    'GET',
    /^\/transactions$/,
    req => {
      requireAuth(req);
      const q = req.query ?? {};
      const page = Number(q.page ?? 1);
      const limit = Number(q.limit ?? 20);
      const type = q.type as TransactionType | undefined;
      const all = sortedTransactions().filter(t => !type || t.type === type);
      const data = all.slice((page - 1) * limit, page * limit);
      const s = summarize(all);
      return {
        success: true,
        data,
        pagination: {
          page,
          limit,
          total: all.length,
          pages: Math.max(1, Math.ceil(all.length / limit)),
        },
        totals: {
          income: s.totalIncome,
          expense: s.totalExpense,
          savings: s.netBalance,
          count: all.length,
        },
      };
    },
  ],
  [
    'POST',
    /^\/transactions$/,
    req => {
      requireAuth(req);
      const body = req.body as CreateTransactionRequest;
      const account = db.accounts.find(a => a.id === body.accountId);
      const budget = mockBudgets.find(b => b.id === body.budgetId);
      if (!account || !budget) {
        throw new AppError({
          status: 404,
          code: 'NOT_FOUND',
          message: 'Account or budget not found',
        });
      }
      account.balance += body.type === 'income' ? body.amount : -body.amount;
      const now = new Date().toISOString();
      const tx: Transaction = {
        id: `t-${Date.now()}`,
        userId: mockUser.id,
        accountId: account.id,
        budgetId: budget.id,
        date: new Date(body.date).toISOString(),
        amount: body.amount,
        vendor: body.vendor,
        description: body.description ?? null,
        type: body.type,
        incomeItemId: null,
        expenseItemId: null,
        installmentCurrent: null,
        installmentTotal: null,
        createdAt: now,
        updatedAt: now,
        account: {
          id: account.id,
          name: account.name,
          type: account.type,
          currency: account.currency,
        },
        budget: { id: budget.id, year: budget.year, month: budget.month },
      };
      db.transactions.push(tx);
      return ok(tx, 'Transaction created successfully');
    },
  ],
];

export async function mockRequest<T>(method: string, path: string, req: MockRequest): Promise<T> {
  if (latencyMs > 0) await new Promise<void>(r => setTimeout(r, latencyMs));
  for (const [m, pattern, handler] of routes) {
    const match = method === m ? pattern.exec(path) : null;
    if (match) return handler(req, match.slice(1)) as T;
  }
  throw new AppError({
    status: 404,
    code: 'NOT_FOUND',
    message: `Mock route not found: ${method} ${path}`,
  });
}
