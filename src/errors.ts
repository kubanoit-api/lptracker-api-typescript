export class ApiError extends Error {
  readonly code: number;

  constructor(code: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}

export class TransportError extends Error {
  readonly status: number | undefined;

  constructor(message: string, options: { status?: number; cause?: unknown } = {}) {
    super(`request failed: ${message}`, options.cause === undefined ? undefined : { cause: options.cause });
    this.name = "TransportError";
    this.status = options.status;
  }
}

export class DecodeError extends Error {
  readonly detail: string;
  readonly body: string;

  constructor(detail: string, body: string) {
    super(`failed to decode response: ${detail}`);
    this.name = "DecodeError";
    this.detail = detail;
    this.body = body;
  }
}
