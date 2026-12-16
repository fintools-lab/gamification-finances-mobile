import { env } from '../app/env';
import { useAuthStore } from '../store/authStore';
import { ApiError, errorFromResponse } from './errors';
import { mockRequest } from './mocks/server';

/** Abort requests that hang; react-query decides whether to retry. */
const REQUEST_TIMEOUT_MS = 20_000;

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
}

/** Called when the API rejects our token (401/440) — wired to sign-out. */
let onUnauthorized: () => void = () => {
  useAuthStore.getState().signOut();
};
export const setUnauthorizedHandler = (fn: () => void) => {
  onUnauthorized = fn;
};

const buildQuery = (query: RequestOptions['query']): string => {
  if (!query) return '';
  const parts = Object.entries(query)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
  return parts.length ? `?${parts.join('&')}` : '';
};

const readBody = async (res: Response): Promise<unknown> => {
  if (res.status === 204) return undefined;
  const text = await res.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
};

/**
 * Typed request against the API. `path` is relative to `env.apiBaseUrl`
 * (which already ends in `/api`), e.g. `apiRequest('/transactions')`.
 * Returns the raw JSON body; callers pick `data` out of the envelope.
 *
 * With `USE_MOCKS=true` the request is answered by the in-memory mock
 * server instead, so the app runs without a backend.
 */
export async function apiRequest<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const method = opts.method ?? 'GET';
  const token = useAuthStore.getState().token;

  if (env.useMocks) {
    try {
      return await mockRequest<T>(method, path, { body: opts.body, query: opts.query, token });
    } catch (err) {
      if (err instanceof ApiError && err.isUnauthorized && token) onUnauthorized();
      throw err;
    }
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch(`${env.apiBaseUrl}${path}${buildQuery(opts.query)}`, {
      method,
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    const aborted = err instanceof Error && err.name === 'AbortError';
    throw new ApiError({
      kind: aborted ? 'timeout' : 'network',
      message: aborted ? 'Request timed out' : 'Network request failed',
    });
  } finally {
    clearTimeout(timer);
  }

  const body = await readBody(res);
  if (!res.ok) {
    const error = errorFromResponse(res.status, body);
    // Only an authenticated request can mean "your session is gone";
    // a 401 from a failed login must not trigger a sign-out.
    if (token && error.isUnauthorized) onUnauthorized();
    throw error;
  }
  return body as T;
}

/** Unwraps the standard `{ success, data }` envelope. */
export async function apiData<T>(path: string, opts?: RequestOptions): Promise<T> {
  const body = await apiRequest<{ data: T }>(path, opts);
  return body.data;
}
