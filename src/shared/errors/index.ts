/**
 * Error management — public API. Import from "@/shared/errors" only.
 * Same module as the web app's, minus the browser-only parts (toasts,
 * error boundaries); failed sections use `<ErrorState>` from components/ui.
 *
 *   normalizeError(err)     any thrown value → AppError (kind, code, status, fieldErrors)
 *   errorFromResponse(...)  HTTP status + body → AppError (transport, mock server)
 *   toUserMessage(err)      user-facing copy (never leaks technical text)
 *   applyFieldErrors(...)   backend validation → react-hook-form fields
 */
export {
  AppError,
  isAppError,
  type AppErrorOptions,
  type ErrorKind,
  type FieldError,
} from './AppError';
export {
  BACKEND_ERROR_CODES,
  CLIENT_ERROR_CODES,
  type ErrorCode,
  type KnownErrorCode,
} from './error-codes';
export { applyFieldErrors, type ApplyFieldErrorsResult } from './form';
export { toUserMessage, toUserTitle } from './messages';
export { errorFromResponse, normalizeError } from './normalize';
