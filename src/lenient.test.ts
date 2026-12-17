import { describe, expect, test } from "bun:test";
import { lenientBool, lenientBoolOpt, lenientF64, lenientI64, lenientId, lenientIdDefault, opt } from "./lenient.js";

describe("lenient id", () => {
  test("accepts numbers, strings and null", () => {
    expect(lenientId.parse(123)).toBe(123);
    expect(lenientId.parse("456")).toBe(456);
    expect(lenientId.parse(" 789 ")).toBe(789);
    expect(lenientId.parse(null)).toBe(0);
    expect(lenientId.parse("abc")).toBe(0);
    expect(lenientId.parse(-5)).toBe(0);
    expect(lenientId.parse(1.9)).toBe(1);
  });

  test("rejects booleans, objects and missing values", () => {
    expect(lenientId.safeParse(true).success).toBe(false);
    expect(lenientId.safeParse({}).success).toBe(false);
    expect(lenientId.safeParse(undefined).success).toBe(false);
  });

  test("default variant treats missing as zero", () => {
    expect(lenientIdDefault.parse(undefined)).toBe(0);
    expect(lenientIdDefault.parse("7")).toBe(7);
  });
});

describe("lenient bool", () => {
  test("numbers and strings", () => {
    expect(lenientBool.parse(true)).toBe(true);
    expect(lenientBool.parse(1)).toBe(true);
    expect(lenientBool.parse(0)).toBe(false);
    expect(lenientBool.parse("")).toBe(false);
    expect(lenientBool.parse("0")).toBe(false);
    expect(lenientBool.parse("false")).toBe(false);
    expect(lenientBool.parse("yes")).toBe(true);
    expect(lenientBool.parse(null)).toBe(false);
  });

  test("optional variant keeps null for absent", () => {
    expect(lenientBoolOpt.parse(undefined)).toBeNull();
    expect(lenientBoolOpt.parse(null)).toBeNull();
    expect(lenientBoolOpt.parse(1)).toBe(true);
    expect(lenientBoolOpt.parse(0)).toBe(false);
  });
});

describe("lenient numbers", () => {
  test("float", () => {
    expect(lenientF64.parse(12.5)).toBe(12.5);
    expect(lenientF64.parse(" 1,5 ")).toBe(1.5);
    expect(lenientF64.parse(null)).toBe(0);
    expect(lenientF64.safeParse("x").success).toBe(false);
    expect(lenientF64.safeParse([]).success).toBe(false);
  });

  test("integer", () => {
    expect(lenientI64.parse(-2)).toBe(-2);
    expect(lenientI64.parse("-3")).toBe(-3);
    expect(lenientI64.parse(null)).toBe(0);
    expect(lenientI64.parse(true)).toBe(1);
    expect(lenientI64.parse(false)).toBe(0);
    expect(lenientI64.safeParse(1.5).success).toBe(false);
    expect(lenientI64.safeParse("1.5").success).toBe(false);
    expect(lenientI64.safeParse({}).success).toBe(false);
  });
});

describe("opt", () => {
  test("normalizes missing to null", () => {
    const schema = opt(lenientId);
    expect(schema.parse(undefined)).toBeNull();
    expect(schema.parse(null)).toBeNull();
    expect(schema.parse("5")).toBe(5);
  });
});
