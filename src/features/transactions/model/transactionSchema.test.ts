import { parseAmount, transactionFormSchema } from './transactionSchema';

const valid = { type: 'expense', amount: '125.50', vendor: 'Walmart', accountId: 'acc-1' } as const;

describe('transactionFormSchema', () => {
  it('accepts a valid expense', () => {
    expect(transactionFormSchema.safeParse(valid).success).toBe(true);
  });

  it.each([
    ['', 'Amount is required'],
    ['abc', 'Use a number like 125.50'],
    ['1.234', 'Use a number like 125.50'],
    ['0', 'Amount must be greater than 0'],
  ])('rejects amount %p', (amount, message) => {
    const result = transactionFormSchema.safeParse({ ...valid, amount });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe(message);
  });

  it('requires a vendor and an account', () => {
    const result = transactionFormSchema.safeParse({ ...valid, vendor: '  ', accountId: '' });
    expect(result.error?.issues.map(i => i.path[0])).toEqual(['vendor', 'accountId']);
  });
});

it('parseAmount strips thousands separators', () => {
  expect(parseAmount('1,250.75')).toBe(1250.75);
});
