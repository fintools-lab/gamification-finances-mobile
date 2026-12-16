/**
 * Every failed request becomes an ApiError built from the API's error body:
 *   { success: false, message, errorCode?, errors?: [{ field|path, message }] }
 */
export type ApiErrorKind = 'http' | 'network' | 'timeout';

export interface FieldError {
  field: string;
  message: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly kind: ApiErrorKind;
  readonly code?: string;
  readonly fieldErrors: FieldError[];

  constructor(opts: {
    message: string;
    status?: number;
    kind?: ApiErrorKind;
    code?: string;
    fieldErrors?: FieldError[];
  }) {
    super(opts.message);
    this.name = 'ApiError';
    this.status = opts.status ?? 0;
    this.kind = opts.kind ?? 'http';
    this.code = opts.code;
    this.fieldErrors = opts.fieldErrors ?? [];
  }

  get isUnauthorized(): boolean {
    return this.status === 401 || this.status === 440;
  }
}

interface ErrorBody {
  message?: unknown;
  errorCode?: unknown;
  errors?: unknown;
}

export const errorFromResponse = (status: number, body: unknown): ApiError => {
  const b = (typeof body === 'object' && body !== null ? body : {}) as ErrorBody;
  const fieldErrors: FieldError[] = Array.isArray(b.errors)
    ? b.errors.flatMap(e => {
        const item = e as {
          field?: string;
          path?: string;
          param?: string;
          message?: string;
          msg?: string;
        };
        const field = item.field ?? item.path ?? item.param;
        const message = item.message ?? item.msg;
        return field && message ? [{ field, message }] : [];
      })
    : [];
  return new ApiError({
    status,
    code: typeof b.errorCode === 'string' ? b.errorCode : undefined,
    message: typeof b.message === 'string' && b.message ? b.message : `Request failed (${status})`,
    fieldErrors,
  });
};

/** A user-facing message for anything a query or mutation can throw. */
export const errorMessage = (error: unknown): string => {
  if (error instanceof ApiError) {
    if (error.kind === 'network') return "Can't reach the server. Check your connection.";
    if (error.kind === 'timeout') return 'The server took too long to answer. Try again.';
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return 'Something went wrong.';
};
