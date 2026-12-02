import axios from 'axios';
import { z } from 'zod';

/**
 * The only error type the UI ever sees. Every failed request is converted to it,
 */
export class ApiError extends Error {
  readonly status: number | null;
  readonly fieldErrors: Readonly<Record<string, string>>;

  constructor(message: string, status: number | null, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }

  /** 4xx: retrying the same request will fail the same way. */
  get isClientError(): boolean {
    return this.status !== null && this.status >= 400 && this.status < 500;
  }
}

const errorBodySchema = z.object({
  detail: z.union([z.string(), z.array(z.object({ msg: z.string() }))]).optional(),
  title: z.string().optional(),
  error: z.string().optional(),
  errors: z.record(z.string(), z.string()).optional(),
});

const FALLBACK_MESSAGES: Partial<Record<number, string>> = {
  400: 'The request is invalid.',
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to do this.',
  404: 'The requested resource was not found.',
  409: 'This conflicts with existing data.',
  413: 'The file is too large.',
  429: 'Too many requests. Please wait a moment and try again.',
};

function fallbackMessage(status: number): string {
  if (status >= 500) {
    return 'The server ran into a problem. Please try again later.';
  }
  return FALLBACK_MESSAGES[status] ?? 'Something went wrong.';
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }
  if (!axios.isAxiosError(error)) {
    return new ApiError(error instanceof Error ? error.message : 'Unexpected error.', null);
  }
  if (!error.response) {
    const timedOut = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT';
    return new ApiError(
      timedOut ? 'The server took too long to respond.' : 'Cannot reach the server. Check your connection.',
      null,
    );
  }

  const { status, data } = error.response;
  const parsed = errorBodySchema.safeParse(data);
  if (!parsed.success) {
    return new ApiError(fallbackMessage(status), status);
  }

  const body = parsed.data;
  const detail = typeof body.detail === 'string' ? body.detail : body.detail?.[0]?.msg;
  const message = detail ?? body.error ?? body.title ?? fallbackMessage(status);
  return new ApiError(message, status, body.errors ?? {});
}