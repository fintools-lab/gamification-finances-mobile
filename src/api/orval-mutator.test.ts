import { setSessionToken, setUnauthorizedHandler } from '@/config/session';
import { AppError } from '@/shared/errors';

import { customInstance } from './orval-mutator';

jest.mock('@/config/env', () => ({
  env: { useMocks: false, apiBaseUrl: 'http://api.test/api', appEnv: 'development' },
}));

const json = (status: number, body: unknown) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ 'Content-Type': 'application/json' }),
    text: async () => (body === undefined ? '' : JSON.stringify(body)),
  } as unknown as Response);

const fetchMock = jest.fn();

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
  setSessionToken('tok-123');
  setUnauthorizedHandler(() => {});
});

const call = <T = { status: number; data: unknown }>(url = '/api/auth/me', init?: RequestInit) =>
  customInstance<T>(url, init);

describe('customInstance (Orval mutator)', () => {
  it('strips the duplicate /api prefix and sends the bearer token', async () => {
    fetchMock.mockResolvedValue(json(200, { success: true, data: [] }));

    await call('/api/budgets/b1/income?page=2', { method: 'GET' });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://api.test/api/budgets/b1/income?page=2');
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer tok-123');
  });

  it("returns Orval's { status, data } shape on success", async () => {
    fetchMock.mockResolvedValue(json(201, { success: true, data: { id: 'i1' } }));
    await expect(call()).resolves.toMatchObject({
      status: 201,
      data: { success: true, data: { id: 'i1' } },
    });
  });

  it("throws an AppError built from the backend body — not 'HTTP 400'", async () => {
    fetchMock.mockResolvedValue(
      json(400, {
        success: false,
        message: 'Validation failed',
        errorCode: 'VALIDATION_ERROR',
        errors: [{ field: 'amount', message: 'Amount must be positive' }],
      }),
    );

    const err = await call().catch((e: unknown) => e);

    expect(err).toBeInstanceOf(AppError);
    expect(err).toMatchObject({
      kind: 'validation',
      code: 'VALIDATION_ERROR',
      status: 400,
      fieldErrors: [{ field: 'amount', message: 'Amount must be positive' }],
    });
  });

  it('turns a failed fetch into a network AppError', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    await expect(call()).rejects.toMatchObject({ kind: 'network', code: 'NETWORK_ERROR' });
  });

  it('signals sign-out on 440 when authenticated', async () => {
    const onUnauthorized = jest.fn();
    setUnauthorizedHandler(onUnauthorized);
    fetchMock.mockResolvedValue(json(440, { errorCode: 'SESSION_REVOKED' }));

    await expect(call()).rejects.toMatchObject({ kind: 'session' });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('does not signal sign-out for anonymous requests', async () => {
    setSessionToken(null);
    const onUnauthorized = jest.fn();
    setUnauthorizedHandler(onUnauthorized);
    fetchMock.mockResolvedValue(json(401, { errorCode: 'INVALID_CREDENTIALS' }));

    await expect(call('/api/auth/login', { method: 'POST' })).rejects.toBeInstanceOf(AppError);
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('handles 204 No Content', async () => {
    fetchMock.mockResolvedValue({ ...json(204, undefined), status: 204, ok: true });
    await expect(call()).resolves.toMatchObject({ status: 204, data: undefined });
  });
});
