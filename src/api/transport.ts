import { mockRequest } from '@/api/mocks/server';
import { env } from '@/config/env';
import { getSessionToken, notifyUnauthorized } from '@/config/session';
import { AppError, errorFromResponse, normalizeError } from '@/shared/errors';

/**
 * The one place that talks to the API. Used by the Orval mutator (generated
 * client) and by the legacy client (`TODO(openapi)` fetchers). It owns:
 *   - the base URL
 *   - the Bearer token (from config/session)
 *   - mock mode (USE_MOCKS=true → in-memory mock server, no network)
 *   - timeouts
 *   - error normalization: every failure becomes an AppError built from the
 *     backend's body (errorCode, message, field errors), never "HTTP 400"
 *   - 401/440 on an authenticated request → sign-out signal
 */

/** Abort requests that hang. React Query (or the caller) decides whether to retry. */
const REQUEST_TIMEOUT_MS = 20_000;

export interface TransportRequest {
  method: string;
  /** Relative to `env.apiBaseUrl` (which ends in `/api`), query string included. */
  path: string;
  /** Already serialized: a JSON string or FormData. */
  body?: RequestInit['body'];
  headers?: RequestInit['headers'];
  signal?: RequestInit['signal'];
}

export interface TransportResponse {
  status: number;
  /** Parsed JSON, raw text, or undefined for empty bodies. */
  body: unknown;
  headers: Headers;
}

/** Parse a response body without throwing on empty / non-JSON payloads. */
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

const parseJson = (body: TransportRequest['body']): unknown => {
  if (typeof body !== 'string') return body ?? undefined;
  try {
    return JSON.parse(body) as unknown;
  } catch {
    return body;
  }
};

const sendToMock = async (req: TransportRequest, token: string | null) => {
  const [pathname, search = ''] = req.path.split('?');
  const query = Object.fromEntries(new URLSearchParams(search));
  const body = await mockRequest<unknown>(req.method, pathname, {
    body: parseJson(req.body),
    query,
    token,
  });
  return { status: req.method === 'POST' ? 201 : 200, body, headers: new Headers() };
};

/** Abort after REQUEST_TIMEOUT_MS, or when the caller's signal aborts. */
const withTimeout = (outer?: RequestInit['signal']) => {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);
  const onAbort = () => controller.abort();
  outer?.addEventListener('abort', onAbort);
  return {
    signal: controller.signal,
    timedOut: () => timedOut,
    done: () => {
      clearTimeout(timer);
      outer?.removeEventListener('abort', onAbort);
    },
  };
};

export const send = async (req: TransportRequest): Promise<TransportResponse> => {
  const token = getSessionToken();
  try {
    if (env.useMocks) return await sendToMock(req, token);

    const headers = new Headers(req.headers);
    headers.set('Accept', 'application/json');
    if (token) headers.set('Authorization', `Bearer ${token}`);
    // FormData sets its own multipart boundary — never force a Content-Type on it.
    if (req.body instanceof FormData) headers.delete('Content-Type');
    else if (typeof req.body === 'string' && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const timeout = withTimeout(req.signal);
    let res: Response;
    try {
      res = await fetch(`${env.apiBaseUrl}${req.path}`, {
        method: req.method,
        headers,
        body: req.body,
        signal: timeout.signal,
      });
    } catch (err) {
      if (timeout.timedOut()) {
        throw new AppError({ message: 'Request timed out', kind: 'network', code: 'TIMEOUT' });
      }
      throw normalizeError(err);
    } finally {
      timeout.done();
    }

    const body = await readBody(res);
    if (!res.ok) throw errorFromResponse(res.status, body);
    return { status: res.status, body, headers: res.headers };
  } catch (err) {
    const error = normalizeError(err);
    // Only an authenticated request can mean "your session is gone";
    // a 401 from a failed login must not trigger a sign-out.
    if (token && error.isAuthFailure) notifyUnauthorized();
    throw error;
  }
};
