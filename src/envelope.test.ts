import { describe, expect, test } from "bun:test";
import { ApiError, DecodeError } from "./errors.js";
import { parseEnvelope } from "./envelope.js";

describe("parseEnvelope", () => {
  test("success returns result", () => {
    const value = parseEnvelope('{"status":"success","result":{"id":"12"}}') as { id: string };
    expect(value.id).toBe("12");
  });

  test("missing result and blank body are null", () => {
    expect(parseEnvelope('{"status":"success"}')).toBeNull();
    expect(parseEnvelope("   ")).toBeNull();
  });

  test("error envelope is ApiError", () => {
    let error = caught(() => parseEnvelope('{"status":"error","errors":[{"code":401,"message":"Invalid login or password"}]}'));
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe(401);
    expect((error as ApiError).message).toBe("Invalid login or password");
    expect((error as ApiError).isUnauthorized()).toBe(true);

    error = caught(() => parseEnvelope('{"status":"error","errors":["boom"]}'));
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe(0);
    expect((error as ApiError).message).toBe("boom");

    error = caught(() => parseEnvelope('{"status":"error"}'));
    expect((error as ApiError).message).toBe("unknown response error");
  });

  test("bare array is result", () => {
    const value = parseEnvelope('[{"id":1},{"id":2}]') as unknown[];
    expect(value).toHaveLength(2);
  });

  test("invalid json is DecodeError", () => {
    expect(caught(() => parseEnvelope("<html>"))).toBeInstanceOf(DecodeError);
  });

  test("rate limited envelope", () => {
    const error = caught(() => parseEnvelope('{"status":"error","errors":[{"code":503,"message":"slow down"}]}')) as ApiError;
    expect(error.isRateLimited()).toBe(true);
  });
});

function caught(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  throw new Error("expected an error");
}
