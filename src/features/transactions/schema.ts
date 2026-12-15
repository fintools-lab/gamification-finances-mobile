import { z } from 'zod';

/** Mirrors the API's createTransactionValidation. */
export const transactionFormSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z
    .string()
    .trim()
    .min(1, 'Amount is required')
    .refine(v => /^\d+(\.\d{1,2})?$/.test(v.replace(/,/g, '')), 'Use a number like 125.50')
    .refine(v => Number(v.replace(/,/g, '')) >= 0.01, 'Amount must be greater than 0'),
  vendor: z.string().trim().min(1, 'Where did it go? (vendor)').max(200, 'Max 200 characters'),
  accountId: z.string().min(1, 'Pick an account'),
  description: z.string().trim().max(500, 'Max 500 characters').optional(),
});

export type TransactionForm = z.infer<typeof transactionFormSchema>;

export const parseAmount = (value: string): number => Number(value.replace(/,/g, ''));
