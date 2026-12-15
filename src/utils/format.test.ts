import { formatMoney, formatMonth, formatRelativeDay, toIsoDate } from './format';

describe('formatMoney', () => {
  it('formats MXN with two decimals', () => {
    expect(formatMoney(1284.3)).toBe('$1,284.30');
  });

  it('puts the sign before the currency symbol', () => {
    expect(formatMoney(-50)).toBe('-$50.00');
    expect(formatMoney(50, { signed: true })).toBe('+$50.00');
  });

  it('masks amounts when hidden', () => {
    expect(formatMoney(999, { hidden: true })).toBe('$•••••');
  });
});

it('formatMonth uses 0-based months', () => {
  expect(formatMonth(2026, 0)).toBe('January 2026');
});

it('formatRelativeDay', () => {
  const now = new Date(2026, 2, 10, 20);
  expect(formatRelativeDay(new Date(2026, 2, 10, 8).toISOString(), now)).toBe('Today');
  expect(formatRelativeDay(new Date(2026, 2, 9, 8).toISOString(), now)).toBe('Yesterday');
  expect(formatRelativeDay(new Date(2026, 2, 4, 8).toISOString(), now)).toBe('Mar 4');
});

it('toIsoDate uses the local calendar date', () => {
  expect(toIsoDate(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
});
