import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import {
  buildTheme as buildTokenTheme,
  type Theme as TokenTheme,
  type ThemeColors,
} from '@fintools-lab/tokens/native';

import { ThemeProvider as DesignSystemThemeProvider } from '@fintools-lab/ui-native';

import { usePreferencesStore } from '@/shared/preferences/preferencesStore';

/**
 * App-only color aliases on top of the design-system tokens. Keep this list
 * short; anything both platforms need belongs in @fintools-lab/tokens.
 */
export interface AppColors extends ThemeColors {
  /**
   * Inline error text and invalid-field borders. The tokens' `danger` is the
   * shadcn `destructive` fill (#811d1d in dark mode), which is unreadable as
   * text on the dark background. TODO: replace once the design system ships a
   * text-safe danger token.
   */
  errorText: string;
}

export interface Theme extends Omit<TokenTheme, 'colors'> {
  colors: AppColors;
}

export type ColorName = keyof AppColors;

export const buildTheme = (dark: boolean): Theme => {
  const base = buildTokenTheme(dark);
  return { ...base, colors: { ...base.colors, errorText: base.colors.expense } };
};

const lightTheme = buildTheme(false);
const darkTheme = buildTheme(true);

const ThemeContext = createContext<Theme>(lightTheme);

/**
 * Resolves the user's appearance preference (system / light / dark) and hands
 * the same theme to @fintools-lab/ui-native, so its components (XpBar,
 * LevelBadge, StreakFlame…) follow the in-app setting, not just the system's.
 */
export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const system = useColorScheme();
  const mode = usePreferencesStore(s => s.themeMode);
  const dark = mode === 'system' ? system === 'dark' : mode === 'dark';
  const theme = useMemo(() => (dark ? darkTheme : lightTheme), [dark]);
  return (
    <ThemeContext.Provider value={theme}>
      <DesignSystemThemeProvider theme={theme}>{children}</DesignSystemThemeProvider>
    </ThemeContext.Provider>
  );
};

export const useTheme = (): Theme => useContext(ThemeContext);
