/** MXN like the web app: "$1,284.30". */
const moneyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatMoney = (
  amount: number,
  opts: { hidden?: boolean; signed?: boolean } = {},
): string => {
  if (opts.hidden) return '$•••••';
  const formatted = moneyFormatter.format(Math.abs(amount));
  if (amount < 0) return `-${formatted}`;
  return opts.signed && amount > 0 ? `+${formatted}` : formatted;
};

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

/** `month` is 0-based, like budgets and JS Date. */
export const formatMonth = (year: number, month: number): string => `${MONTHS[month]} ${year}`;

/** "Today", "Yesterday" or "Mar 4". */
export const formatRelativeDay = (iso: string, now: Date = new Date()): string => {
  const d = new Date(iso);
  const days = Math.round((startOfDay(now).getTime() - startOfDay(d).getTime()) / 86_400_000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
};

export const startOfDay = (d: Date): Date => {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

/** Local calendar date as `YYYY-MM-DD` (what the API's date fields accept). */
export const toIsoDate = (d: Date): string => {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
};

export const clampPercent = (value: number): number =>
  Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
