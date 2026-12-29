import { create } from 'zustand';

import { setSessionToken } from '@/config/session';
import { tokenStorage } from '@/config/token-storage';
import type { SessionUser } from '@/api/types';

export type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

interface AuthState {
  status: AuthStatus;
  /** JWT, also mirrored in config/session so the API client can read it synchronously. */
  token: string | null;
  /** Basic user from the login response; `/auth/me` refines it via react-query. */
  user: SessionUser | null;
  /** Reads the token from the keychain on app start. */
  hydrate: () => Promise<void>;
  signIn: (token: string, user: SessionUser | null) => Promise<void>;
  signOut: () => Promise<void>;
}

/**
 * Client-side session state. The token lives in the iOS Keychain / Android
 * Keystore (react-native-keychain); this store only caches it in memory.
 * Server data (profile, transactions…) belongs to react-query, not here.
 */
export const useAuthStore = create<AuthState>(set => ({
  status: 'loading',
  token: null,
  user: null,
  hydrate: async () => {
    const token = await tokenStorage.get();
    setSessionToken(token);
    set({ token, status: token ? 'signedIn' : 'signedOut' });
  },
  signIn: async (token, user) => {
    await tokenStorage.set(token);
    setSessionToken(token);
    set({ token, user, status: 'signedIn' });
  },
  signOut: async () => {
    await tokenStorage.clear();
    setSessionToken(null);
    set({ token: null, user: null, status: 'signedOut' });
  },
}));
