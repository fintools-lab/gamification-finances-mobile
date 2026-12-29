import { send } from './transport';

/**
 * Orval custom mutator (fetch client) — the transport for every generated call.
 *
 * Orval invokes it as `customInstance<ResponseUnion>(url, requestInit)` where
 * `requestInit.body` is already serialized and expects back the per-route
 * union `{ status, data, headers }`. Auth, mock mode and errors are handled by
 * `send` (src/api/transport.ts); a non-2xx response throws an AppError, so
 * callers only ever see the success arm (see `unwrap`).
 *
 * Same contract as the web app's mutator. Not @aglaya/api-core: it throws
 * "HTTP 400" before reading the body and the backend's errorCode is lost.
 */

/**
 * Orval bakes the spec path ("/api/auth/login") into the URL, while
 * `env.apiBaseUrl` already ends with "/api" — strip the duplicate prefix.
 */
const stripApiPrefix = (url: string): string => (url.startsWith('/api/') ? url.slice(4) : url);

export const customInstance = async <T>(url: string, init: RequestInit = {}): Promise<T> => {
  const res = await send({
    method: init.method ?? 'GET',
    path: stripApiPrefix(url),
    body: init.body,
    headers: init.headers,
    signal: init.signal,
  });
  // The cast is needed because T is a per-status discriminated union we can't narrow here.
  return { status: res.status, data: res.body, headers: res.headers } as unknown as T;
};
