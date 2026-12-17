import { z } from "zod";
import { lenient, lenientI64Default, lenientId, lenientIdDefault, opt, optList, show } from "../lenient.js";
import { EmployeeSchema } from "./project.js";

export const RemindMethod = {
  SMS: "sms",
  EMAIL: "email",
  CALL: "call",
  POPUP: "popup",
} as const;
export type RemindMethod = (typeof RemindMethod)[keyof typeof RemindMethod];

const REMIND_METHODS: readonly string[] = Object.values(RemindMethod);

export const remindMethods = lenient((value, fail): RemindMethod[] => {
  if (value === null || value === undefined) {
    return [];
  }
  let items: unknown[];
  if (Array.isArray(value)) {
    items = value;
  } else if (typeof value === "string") {
    items = value.split(",").map((part) => part.trim()).filter((part) => part !== "");
  } else {
    return fail(`invalid remind_method: ${show(value)}`);
  }
  const methods: RemindMethod[] = [];
  for (const item of items) {
    if (typeof item !== "string" || !REMIND_METHODS.includes(item)) {
      return fail(`invalid remind_method: ${show(item)}`);
    }
    methods.push(item as RemindMethod);
  }
  return methods;
});

export const LabelSchema = z.object({
  id: lenientId,
  name: z.string(),
  color: opt(z.string()),
});
export type Label = z.infer<typeof LabelSchema>;

export const LABEL_COLORS = [
  "DCEBD8",
  "D2E4EB",
  "F7D1D0",
  "DDDDDD",
  "FFD5C2",
  "D1F3EC",
  "E1D8ED",
  "F7F0C5",
] as const;

export const TaskSchema = z.object({
  id: lenientId,
  title: z.string(),
  text: opt(z.string()),
  owner_id: lenientIdDefault,
  project_id: lenientIdDefault,
  date_start: lenientI64Default,
  date_end: lenientI64Default,
  remind_type: lenientI64Default,
  remind_method: remindMethods,
  lead_id: lenientIdDefault,
  visibility: lenientI64Default,
  status: lenientI64Default,
  observers: optList(EmployeeSchema),
  labels: optList(LabelSchema),
});
export type Task = z.infer<typeof TaskSchema>;
