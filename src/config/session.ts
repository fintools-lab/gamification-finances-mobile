/**
 * Session state the API transport needs, kept below the features so
 * `src/api` never imports from `src/features` (imports only flow downward).
 *
 * - The auth store (features/auth) mirrors the JWT here on sign-in/out.
 * - The app shell (src/app) wires what happens when the API rejects the token.
 */
let token: string | null = null;
let onUnauthorized: () => void = () => {};

export const getSessionToken = (): string | null => token;
export const setSessionToken = (next: string | null): void => {
  token = next;
};

/** Called by the API client when an authenticated request gets 401/440. */
export const notifyUnauthorized = (): void => onUnauthorized();
export const setUnauthorizedHandler = (fn: () => void): void => {
  onUnauthorized = fn;
};
