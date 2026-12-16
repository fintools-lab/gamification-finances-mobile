import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { usePreferencesStore } from '../store/preferencesStore';
import { darkColors, lightColors, type ColorTokens } from './colors';
import { radius, spacing } from './spacing';
import { fonts, textVariants } from './typography';

export interface Theme {
  dark: boolean;
  colors: ColorTokens;
  spacing: typeof spacing;
  radius: typeof radius;
  fonts: typeof fonts;
  text: typeof textVariants;
}

export const buildTheme = (dark: boolean): Theme => ({
  dark,
  colors: dark ? darkColors : lightColors,
  spacing,
  radius,
  fonts,
  text: textVariants,
});

const ThemeContext = createContext<Theme>(buildTheme(false));

/** Resolves the user's appearance preference (system / light / dark). */
export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const system = useColorScheme();
  const mode = usePreferencesStore(s => s.themeMode);
  const dark = mode === 'system' ? system === 'dark' : mode === 'dark';
  const theme = useMemo(() => buildTheme(dark), [dark]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): Theme => useContext(ThemeContext);
