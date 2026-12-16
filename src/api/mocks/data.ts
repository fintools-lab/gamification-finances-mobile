import type { SavingsGoal } from '../../features/goals/model';
import type { Account, Budget, Transaction, UserProfile } from '../types';

/**
 * Sample data for USE_MOCKS=true. Dates are relative to "today" so the
 * dashboard always has a current month, recent activity and a live streak.
 */

export const MOCK_USER_ID = '6f1c1d2e-0000-4000-8000-000000000001';

export const mockUser: UserProfile = {
  id: MOCK_USER_ID,
  email: 'demo@fintools.dev',
  name: 'Demo Player',
  role: 'user',
  isActive: true,
  lastLogin: new Date().toISOString(),
  createdAt: '2025-01-15T12:00:00.000Z',
  updatedAt: new Date().toISOString(),
};

const ts = '2025-01-15T12:00:00.000Z';

export const mockAccounts: Account[] = [
  {
    id: 'a0000000-0000-4000-8000-000000000001',
    userId: MOCK_USER_ID,
    name: 'Nómina',
    type: 'checking',
    balance: 18450.5,
    currency: 'MXN',
    isActive: true,
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'a0000000-0000-4000-8000-000000000002',
    userId: MOCK_USER_ID,
    name: 'Ahorro',
    type: 'savings',
    balance: 42300,
    currency: 'MXN',
    isActive: true,
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'a0000000-0000-4000-8000-000000000003',
    userId: MOCK_USER_ID,
    name: 'Tarjeta de crédito',
    type: 'credit_card',
    balance: -3820.75,
    currency: 'MXN',
    isActive: true,
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'a0000000-0000-4000-8000-000000000004',
    userId: MOCK_USER_ID,
    name: 'Vales',
    type: 'vales',
    balance: 1250,
    currency: 'MXN',
    isActive: true,
    createdAt: ts,
    updatedAt: ts,
  },
];

const budgetId = (offset: number) => `b0000000-0000-4000-8000-00000000000${offset + 1}`;

const makeBudget = (monthsAgo: number): Budget => {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - monthsAgo);
  const id = budgetId(monthsAgo);
  const incomeItems = [
    {
      id: `${id}-i1`,
      budgetId: id,
      accountId: mockAccounts[0].id,
      description: 'Salario',
      amount: 32000,
      type: 'Transfer' as const,
    },
    {
      id: `${id}-i2`,
      budgetId: id,
      accountId: mockAccounts[3].id,
      description: 'Vales de despensa',
      amount: 2500,
      type: 'Vales' as const,
    },
  ];
  const expenseItems = [
    { id: `${id}-e1`, budgetId: id, description: 'Renta', amount: 11000, type: 'Fixed' as const },
    { id: `${id}-e2`, budgetId: id, description: 'Súper', amount: 5500, type: 'Variable' as const },
    {
      id: `${id}-e3`,
      budgetId: id,
      description: 'Transporte',
      amount: 1800,
      type: 'Variable' as const,
    },
    {
      id: `${id}-e4`,
      budgetId: id,
      description: 'Servicios',
      amount: 1900,
      type: 'Fixed' as const,
    },
    {
      id: `${id}-e5`,
      budgetId: id,
      description: 'Salidas',
      amount: 2500,
      type: 'Variable' as const,
    },
  ];
  const totalIncome = incomeItems.reduce((s, i) => s + i.amount, 0);
  const totalExpense = expenseItems.reduce((s, i) => s + i.amount, 0);
  const netSavings = totalIncome - totalExpense;
  return {
    id,
    userId: MOCK_USER_ID,
    year: d.getFullYear(),
    month: d.getMonth(),
    incomeItems,
    expenseItems,
    totalIncome,
    totalExpense,
    netSavings,
    savingsRate: Math.round((netSavings / totalIncome) * 10000) / 100,
    createdAt: ts,
    updatedAt: ts,
  };
};

export const mockBudgets: Budget[] = [makeBudget(0), makeBudget(1), makeBudget(2)];

const daysAgo = (n: number, hour = 12): string => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};

type Seed = [
  daysAgo: number,
  vendor: string,
  amount: number,
  type: 'income' | 'expense',
  expenseItem?: string,
  account?: number,
];

const seeds: Seed[] = [
  [0, 'Café Punta del Cielo', 68, 'expense', 'e5', 2],
  [0, 'Uber', 142.5, 'expense', 'e3', 2],
  [1, 'Walmart', 1284.3, 'expense', 'e2', 0],
  [2, 'CFE', 640, 'expense', 'e4', 0],
  [3, 'Netflix', 249, 'expense', 'e5', 2],
  [4, 'Soriana', 856.9, 'expense', 'e2', 3],
  [5, 'Gasolina', 900, 'expense', 'e3', 0],
  [6, 'Transferencia a ahorro', 3000, 'income', undefined, 1],
  [8, 'Renta', 11000, 'expense', 'e1', 0],
  [10, 'Telmex', 489, 'expense', 'e4', 0],
  [12, 'Cine', 320, 'expense', 'e5', 2],
  [14, 'Salario', 16000, 'income', undefined, 0],
  [17, 'Farmacia', 215.4, 'expense', 'e2', 0],
  [20, 'Vales de despensa', 2500, 'income', undefined, 3],
  [29, 'Salario', 16000, 'income', undefined, 0],
];

export const mockTransactions: Transaction[] = seeds.map(
  ([ago, vendor, amount, type, item, acc = 0], i) => {
    const date = daysAgo(ago, 9 + (i % 10));
    const d = new Date(date);
    const budget =
      mockBudgets.find(b => b.year === d.getFullYear() && b.month === d.getMonth()) ??
      mockBudgets[0];
    const account = mockAccounts[acc];
    return {
      id: `t0000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`,
      userId: MOCK_USER_ID,
      accountId: account.id,
      budgetId: budget.id,
      date,
      amount,
      vendor,
      description: null,
      type,
      incomeItemId: null,
      expenseItemId: item ? `${budget.id}-${item}` : null,
      installmentCurrent: null,
      installmentTotal: null,
      createdAt: date,
      updatedAt: date,
      account: {
        id: account.id,
        name: account.name,
        type: account.type,
        currency: account.currency,
      },
      budget: { id: budget.id, year: budget.year, month: budget.month },
    };
  },
);

export const mockGoals: SavingsGoal[] = [
  {
    id: 'goal-1',
    name: 'Fondo de emergencia',
    emoji: '🛟',
    target: 60000,
    saved: 42300,
    deadline: undefined,
  },
  {
    id: 'goal-2',
    name: 'Viaje a Oaxaca',
    emoji: '🏝️',
    target: 15000,
    saved: 6200,
    deadline: undefined,
  },
  {
    id: 'goal-3',
    name: 'Laptop nueva',
    emoji: '💻',
    target: 28000,
    saved: 3500,
    deadline: undefined,
  },
];
