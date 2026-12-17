import { ApiError, DecodeError } from "./errors.js";

const BODY_EXCERPT = 2000;

export function excerpt(text: string): string {
  return text.length > BODY_EXCERPT ? text.slice(0, BODY_EXCERPT) : text;
}

export function parseEnvelope(text: string): unknown {
  if (text.trim() === "") {
    return null;
  }
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (error) {
    throw new DecodeError(String(error), excerpt(text));
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return value;
  }
  const object = value as Record<string, unknown>;
  if (!("status" in object)) {
    return value;
  }
  if (Array.isArray(object.errors)) {
    const first = object.errors[0];
    if (first !== undefined) {
      throw apiErrorFrom(first);
    }
  }
  if (object.status === "success") {
    return object.result === undefined ? null : object.result;
  }
  throw new ApiError(0, "unknown response error");
}

export function apiErrorFrom(first: unknown): ApiError {
  const plain = (value: unknown): string => (typeof value === "string" ? value : JSON.stringify(value));
  if (typeof first !== "object" || first === null || Array.isArray(first)) {
    return new ApiError(0, plain(first));
  }
  const entry = first as Record<string, unknown>;
  const raw = entry.code;
  const code = typeof raw === "number" && Number.isInteger(raw) && raw >= 0 ? raw : 0;
  const message = entry.message === undefined ? plain(first) : plain(entry.message);
  return new ApiError(code, message);
}
