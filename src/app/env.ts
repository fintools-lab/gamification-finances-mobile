import { Platform } from 'react-native';
import Config from 'react-native-config';

/**
 * Typed access to build-time config (.env via react-native-config).
 * Values are baked into the native build: rebuild after editing .env.
 */

const parseBool = (value: string | undefined, fallback: boolean): boolean => {
  if (value === undefined || value === '') return fallback;
  return value === 'true' || value === '1';
};

/** The Android emulator reaches the host machine at 10.0.2.2, not localhost. */
const defaultApiBaseUrl = Platform.select({
  android: 'http://10.0.2.2:3000/api',
  default: 'http://localhost:3000/api',
});

export type AppEnv = 'development' | 'staging' | 'production';

export const env = {
  appEnv: (Config.APP_ENV ?? 'development') as AppEnv,
  /** Base URL of api-gamification-finances, including the `/api` prefix. */
  apiBaseUrl: (Config.API_BASE_URL || defaultApiBaseUrl).replace(/\/+$/, ''),
  /** Serve in-memory mock data instead of calling the API (default: on). */
  useMocks: parseBool(Config.USE_MOCKS, true),
} as const;
