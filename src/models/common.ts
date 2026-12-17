import { z } from "zod";
import { type JsonValue, lenientF64, lenientId, lenientIdDefault, opt, optJson } from "../lenient.js";

export const AuthorSchema = z.object({
  id: lenientIdDefault,
  type: opt(z.string()),
  name: opt(z.string()),
  job: opt(z.string()),
});
export type Author = z.infer<typeof AuthorSchema>;

export const LoginResultSchema = z.object({
  token: z.string(),
  account_id: opt(lenientId),
  expires_at: opt(z.string()),
});
export type LoginResult = z.infer<typeof LoginResultSchema>;

export const CustomSchema = z.object({
  id: lenientId,
  name: opt(z.string()),
  type: opt(z.string()),
  value: optJson(),
});
export type Custom = z.infer<typeof CustomSchema>;

export type CustomValues = Record<string, JsonValue>;

export const PaymentSchema = z.object({
  category: z.string(),
  purpose: z.string(),
  sum: lenientF64,
});
export type Payment = z.infer<typeof PaymentSchema>;
