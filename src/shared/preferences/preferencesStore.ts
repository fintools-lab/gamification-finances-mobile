import { create } from 'zustand';

export type ThemeMode = 'system' | 'light' | 'dark';

interface PreferencesState {
  themeMode: ThemeMode;
  /** Masks amounts on screen (handy when showing the app to someone). */
  hideAmounts: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  toggleHideAmounts: () => void;
}

/** UI-only preferences. In-memory for now (no persistence layer yet). */
export const usePreferencesStore = create<PreferencesState>(set => ({
  themeMode: 'system',
  hideAmounts: false,
  setThemeMode: themeMode => set({ themeMode }),
  toggleHideAmounts: () => set(s => ({ hideAmounts: !s.hideAmounts })),
}));
