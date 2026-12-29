import { send } from './transport';

/*
 * Client for routes that aren't in the OpenAPI spec yet. Used ONLY by feature
 * fetchers marked `TODO(openapi)` (accounts, budgets, transactions). When a
 * route lands in the spec, switch its fetcher to the generated function and
 * delete it here; delete this file when the last one is gone.
 */

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
}

const buildQuery = (query: RequestOptions['query']): string => {
  if (!query) return '';
  const parts = Object.entries(query)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
  return parts.length ? `?${parts.join('&')}` : '';
};

/**
 * Typed request against the API. `path` is relative to `env.apiBaseUrl`
 * (which already ends in `/api`), e.g. `apiRequest('/transactions')`.
 * Returns the raw JSON body; throws an AppError on failure.
 */
export async function apiRequest<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const res = await send({
    method: opts.method ?? 'GET',
    path: `${path}${buildQuery(opts.query)}`,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  return res.body as T;
}

/** Unwraps the standard `{ success, data }` envelope. */
export async function apiData<T>(path: string, opts?: RequestOptions): Promise<T> {
  const body = await apiRequest<{ data: T }>(path, opts);
  return body.data;
}
