export type ErrorKind =
  | "invalid_request"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "server"
  | "rate_limited"
  | "unknown";

export function apiErrorKind(code: number): ErrorKind {
  switch (code) {
    case 400:
      return "invalid_request";
    case 401:
      return "unauthorized";
    case 403:
      return "forbidden";
    case 404:
      return "not_found";
    case 500:
      return "server";
    case 503:
      return "rate_limited";
    default:
      return "unknown";
  }
}

export function httpErrorKind(status: number): ErrorKind | undefined {
  switch (status) {
    case 400:
      return "invalid_request";
    case 401:
      return "unauthorized";
    case 403:
      return "forbidden";
    case 404:
      return "not_found";
    case 500:
      return "server";
    case 503:
    case 429:
      return "rate_limited";
    default:
      return undefined;
  }
}

export abstract class LpTrackerError extends Error {
  abstract kind(): ErrorKind | undefined;

  isUnauthorized(): boolean {
    return this.kind() === "unauthorized";
  }

  isRateLimited(): boolean {
    return this.kind() === "rate_limited";
  }
}

export class ApiError extends LpTrackerError {
  readonly code: number;

  constructor(code: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }

  kind(): ErrorKind {
    return apiErrorKind(this.code);
  }
}

export class TransportError extends LpTrackerError {
  readonly status: number | undefined;

  constructor(message: string, options: { status?: number; cause?: unknown } = {}) {
    super(`request failed: ${message}`, options.cause === undefined ? undefined : { cause: options.cause });
    this.name = "TransportError";
    this.status = options.status;
  }

  kind(): ErrorKind | undefined {
    return this.status === undefined ? undefined : httpErrorKind(this.status);
  }
}

export class DecodeError extends LpTrackerError {
  readonly detail: string;
  readonly body: string;

  constructor(detail: string, body: string) {
    super(`failed to decode response: ${detail}`);
    this.name = "DecodeError";
    this.detail = detail;
    this.body = body;
  }

  kind(): undefined {
    return undefined;
  }
}
