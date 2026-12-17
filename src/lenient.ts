import { z } from "zod";

export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export const jsonValue: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonValue),
    z.record(z.string(), jsonValue),
  ]),
);

export function lenient<T>(parse: (value: unknown, fail: (message: string) => never) => T) {
  return z.unknown().optional().transform((value, ctx) =>
    parse(value, (message) => {
      ctx.addIssue({ code: "custom", message, input: value });
      return z.NEVER;
    }),
  );
}

export function show(value: unknown): string {
  const text = JSON.stringify(value);
  return text === undefined ? String(value) : text;
}

const ID_TEXT = /^\+?\d+$/;
const INT_TEXT = /^[+-]?\d+$/;
const FLOAT_TEXT = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;

function idFrom(value: unknown): number | null {
  if (value === null) {
    return 0;
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : null;
  }
  if (typeof value === "string") {
    const text = value.trim();
    if (!ID_TEXT.test(text)) {
      return 0;
    }
    const parsed = Number(text);
    return Number.isSafeInteger(parsed) ? parsed : 0;
  }
  return null;
}

function boolFrom(value: unknown): boolean {
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "number") {
    return Number.isInteger(value) && value !== 0;
  }
  if (typeof value === "string") {
    return !(value === "" || value === "0" || value === "false");
  }
  return false;
}

export const lenientId = lenient((value, fail) => {
  const id = idFrom(value);
  return id === null ? fail(`invalid id: ${show(value)}`) : id;
});

export const lenientIdDefault = lenient((value, fail) => {
  if (value === undefined) {
    return 0;
  }
  const id = idFrom(value);
  return id === null ? fail(`invalid id: ${show(value)}`) : id;
});

export const lenientBool = z.unknown().optional().transform(boolFrom);

export const lenientBoolOpt = z.unknown().optional().transform((value): boolean | null =>
  value === null || value === undefined ? null : boolFrom(value),
);

export const lenientF64 = lenient((value, fail) => {
  if (value === null) {
    return 0;
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : fail("invalid number");
  }
  if (typeof value === "string") {
    const text = value.trim().replace(/,/g, ".");
    return FLOAT_TEXT.test(text) ? Number(text) : fail("invalid float literal");
  }
  return fail(`invalid number: ${show(value)}`);
});

function intFrom(value: unknown): number | null {
  if (value === null) {
    return 0;
  }
  if (typeof value === "number") {
    return Number.isInteger(value) ? value : null;
  }
  if (typeof value === "string") {
    const text = value.trim();
    if (!INT_TEXT.test(text)) {
      return null;
    }
    const parsed = Number(text);
    return Number.isSafeInteger(parsed) ? parsed : null;
  }
  if (typeof value === "boolean") {
    return value ? 1 : 0;
  }
  return null;
}

export const lenientI64 = lenient((value, fail) => {
  const parsed = intFrom(value);
  return parsed === null ? fail(`invalid integer: ${show(value)}`) : parsed;
});

export const lenientI64Default = lenient((value, fail) => {
  if (value === undefined) {
    return 0;
  }
  const parsed = intFrom(value);
  return parsed === null ? fail(`invalid integer: ${show(value)}`) : parsed;
});

export function opt<T extends z.ZodType>(schema: T) {
  return schema.nullish().transform((value): T["_output"] | null => value ?? null);
}

export function optList<T extends z.ZodType>(schema: T) {
  return z.array(schema).nullish().transform((value): T["_output"][] => value ?? []);
}

export function optJson() {
  return jsonValue.nullish().transform((value): JsonValue | null => value ?? null);
}
