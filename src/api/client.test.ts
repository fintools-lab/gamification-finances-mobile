import { useAuthStore } from '../store/authStore';
import { apiData, apiRequest, setUnauthorizedHandler } from './client';
import { ApiError } from './errors';

jest.mock('../app/env', () => ({
  env: { useMocks: false, apiBaseUrl: 'http://api.test/api', appEnv: 'development' },
}));

const jsonResponse = (status: number, body: unknown) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(body),
  } as Response);

describe('apiRequest (real network mode)', () => {
  const fetchMock = jest.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock;
    useAuthStore.setState({ token: null, status: 'signedOut' });
  });

  it('builds the URL from the base URL and query, and sends the bearer token', async () => {
    useAuthStore.setState({ token: 'jwt-123', status: 'signedIn' });
    fetchMock.mockResolvedValue(jsonResponse(200, { success: true, data: [] }));

    await apiRequest('/transactions', { query: { page: 1, type: 'expense', budgetId: undefined } });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://api.test/api/transactions?page=1&type=expense');
    expect(init.headers.Authorization).toBe('Bearer jwt-123');
  });

  it('serializes JSON bodies', async () => {
    fetchMock.mockResolvedValue(jsonResponse(201, { success: true, data: { id: 't1' } }));
    const data = await apiData<{ id: string }>('/transactions', {
      method: 'POST',
      body: { amount: 10 },
    });
    expect(data).toEqual({ id: 't1' });
    const init = fetchMock.mock.calls[0][1];
    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"amount":10}');
    expect(init.headers['Content-Type']).toBe('application/json');
  });

  it('turns API error bodies into ApiError', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(400, {
        success: false,
        message: 'Validation failed',
        errorCode: 'VALIDATION_ERROR',
        errors: [{ path: 'amount', msg: 'Amount must be a positive number' }],
      }),
    );
    const error = await apiRequest('/transactions').catch(e => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'Validation failed',
      fieldErrors: [{ field: 'amount', message: 'Amount must be a positive number' }],
    });
  });

  it('signs out on 401 only when a token was sent', async () => {
    const onUnauthorized = jest.fn();
    setUnauthorizedHandler(onUnauthorized);
    fetchMock.mockResolvedValue(
      jsonResponse(401, { success: false, message: 'Invalid credentials' }),
    );

    await expect(apiRequest('/auth/login', { method: 'POST', body: {} })).rejects.toThrow(
      'Invalid credentials',
    );
    expect(onUnauthorized).not.toHaveBeenCalled();

    useAuthStore.setState({ token: 'expired', status: 'signedIn' });
    await expect(apiRequest('/auth/me')).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('maps fetch failures to a network ApiError', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    await expect(apiRequest('/accounts')).rejects.toMatchObject({ kind: 'network' });
  });
});
