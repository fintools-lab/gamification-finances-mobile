/**
 * Color tokens mirrored from the web app (gamification-finances/src/index.css).
 *
 * Same two-layer idea as the web: a small primitive palette, and semantic
 * tokens that components use. Light = the web's default theme; dark = the
 * "deep space" brand palette (obsidian canvas + neon mint).
 */

const palette = {
  white: '#ffffff',
  slate900: '#0f172a',
  slate100: '#f1f5f9',
  slate500: '#64748b',
  slate200: '#e2e8f0',

  emerald50: '#edfdf5',
  emerald600: '#158e58',
  mint500: '#4edea3',
  mint600: '#10b981',
  mint950: '#003824',

  rose50: '#fff0f1',
  rose600: '#e21d48',
  roseSoft: '#ffb2b7',

  amber50: '#fffbeb',
  amber400: '#fbbd23',
  amber500: '#f59f0a',
  amber600: '#db7706',

  sky50: '#f0f9ff',
  sky500: '#0da2e7',
  sky600: '#0284c5',

  violet500: '#895af6',
  violet600: '#7c3bed',

  obsidian: '#0b1326',
  onSurface: '#dbe2fd',
  surface: '#0f172a',
  surfaceHigh: '#222a3e',
  edge: '#1e293b',
  sage: '#bbcac0',
} as const;

export interface ColorTokens {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  muted: string;
  mutedForeground: string;
  border: string;
  primary: string;
  primaryForeground: string;

  success: string;
  warning: string;
  danger: string;
  dangerSubtle: string;

  income: string;
  incomeSubtle: string;
  expense: string;
  expenseSubtle: string;
  savings: string;
  savingsSubtle: string;

  xp: string;
  level: string;
  streak: string;
}

export const lightColors: ColorTokens = {
  background: palette.white,
  foreground: palette.slate900,
  card: palette.white,
  cardForeground: palette.slate900,
  muted: palette.slate100,
  mutedForeground: palette.slate500,
  border: palette.slate200,
  primary: palette.slate900,
  primaryForeground: '#f8fafc',

  success: palette.emerald600,
  warning: palette.amber500,
  danger: palette.rose600,
  dangerSubtle: palette.rose50,

  income: palette.emerald600,
  incomeSubtle: palette.emerald50,
  expense: palette.rose600,
  expenseSubtle: palette.rose50,
  savings: palette.sky600,
  savingsSubtle: palette.sky50,

  xp: palette.amber500,
  level: palette.violet600,
  streak: palette.amber600,
};

export const darkColors: ColorTokens = {
  background: palette.obsidian,
  foreground: palette.onSurface,
  card: palette.surface,
  cardForeground: palette.onSurface,
  muted: palette.surfaceHigh,
  mutedForeground: palette.sage,
  border: palette.edge,
  primary: palette.mint500,
  primaryForeground: palette.mint950,

  success: palette.mint500,
  warning: palette.amber400,
  danger: palette.roseSoft,
  dangerSubtle: '#3b161d',

  income: palette.mint500,
  incomeSubtle: '#113224',
  expense: palette.roseSoft,
  expenseSubtle: '#3b161d',
  savings: palette.sky500,
  savingsSubtle: '#0c2531',

  xp: palette.amber400,
  level: palette.violet500,
  streak: palette.amber500,
};

/** `#rrggbb` + alpha (0–1) → `#rrggbbaa`, for tinted chips and tracks. */
export const withAlpha = (hex: string, alpha: number): string => {
  const a = Math.round(Math.min(1, Math.max(0, alpha)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${a}`;
};
