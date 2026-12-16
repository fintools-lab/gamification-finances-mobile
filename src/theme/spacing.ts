/** 4-pt spacing scale. `card`/`gutter` match the web's bento tokens (24px). */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  card: 20,
  gutter: 16,
} as const;

/** Web `--radius: 0.5rem` → 8; cards on mobile read better a bit rounder. */
export const radius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  pill: 999,
} as const;
