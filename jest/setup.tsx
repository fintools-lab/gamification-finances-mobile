/* Native-module mocks for Jest. Tests run with USE_MOCKS=true and no latency. */
import { setMockLatency } from '../src/api/mocks/server';

jest.mock('react-native-config', () => ({
  __esModule: true,
  default: { USE_MOCKS: 'true', API_BASE_URL: 'http://localhost:3000/api', APP_ENV: 'test' },
}));

jest.mock('react-native-keychain', () => {
  const store = new Map<string, string>();
  return {
    ACCESSIBLE: { AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 'AccessibleAfterFirstUnlockThisDeviceOnly' },
    setGenericPassword: jest.fn(
      async (username: string, password: string, opts?: { service?: string }) => {
        store.set(opts?.service ?? 'default', password);
        return { service: opts?.service, storage: 'mock' };
      },
    ),
    getGenericPassword: jest.fn(async (opts?: { service?: string }) => {
      const password = store.get(opts?.service ?? 'default');
      return password
        ? { username: 'jwt', password, service: opts?.service, storage: 'mock' }
        : false;
    }),
    resetGenericPassword: jest.fn(async (opts?: { service?: string }) =>
      store.delete(opts?.service ?? 'default'),
    ),
  };
});

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

// Icons are SVG; render them as plain Views in tests.
jest.mock('lucide-react-native', () => {
  const { View } = require('react-native');
  return new Proxy(
    {},
    {
      get: (_target, name) => {
        if (name === '__esModule') return true;
        const Icon = (props: object) => <View {...props} />;
        return Icon;
      },
    },
  );
});

setMockLatency(0);

// react-query schedules 5-minute garbage-collection timers that keep Jest
// alive after the run. gcTime: Infinity schedules none.
jest.mock('../src/app/queryClient', () => {
  const actual = jest.requireActual('../src/app/queryClient');
  return {
    ...actual,
    createQueryClient: () => {
      const client = actual.createQueryClient();
      client.setDefaultOptions({
        ...client.getDefaultOptions(),
        queries: { ...client.getDefaultOptions().queries, gcTime: Infinity, retry: false },
        mutations: { ...client.getDefaultOptions().mutations, gcTime: Infinity },
      });
      return client;
    },
  };
});
