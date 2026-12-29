/**
 * Theme for the app. Every value comes from the shared design system
 * (@fintools-lab/tokens/native); this folder only adds the provider that follows
 * the user's appearance preference and a few app-only aliases.
 */
export {
  elevation,
  fonts,
  motion,
  radius,
  space,
  spacing,
  text as textVariants,
  touchTarget,
  withAlpha,
  type TextVariant,
} from '@fintools-lab/tokens/native';
export {
  buildTheme,
  ThemeProvider,
  useTheme,
  type AppColors,
  type ColorName,
  type Theme,
} from './ThemeProvider';
