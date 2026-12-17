import { z } from "zod";
import { lenientBool, lenientBoolOpt, lenientId, lenientIdDefault, opt, optList } from "../lenient.js";

export const ProjectSchema = z.object({
  id: lenientId,
  name: z.string(),
  page: opt(z.string()),
  domain: opt(z.string()),
});
export type Project = z.infer<typeof ProjectSchema>;

export const CategorySchema = z.object({
  name: z.string(),
  color: opt(z.string()),
});
export type Category = z.infer<typeof CategorySchema>;

export const CustomFieldSchema = z.object({
  id: lenientId,
  project_id: lenientIdDefault,
  name: opt(z.string()),
  type: opt(z.string()),
  show_in_leads: lenientBoolOpt,
  show_in_deals: lenientBoolOpt,
  is_multi_select: lenientBoolOpt,
  is_required: lenientBoolOpt,
  description: opt(z.string()),
  is_multi_line: lenientBoolOpt,
  categories: optList(CategorySchema),
  values: optList(z.string()),
});
export type CustomField = z.infer<typeof CustomFieldSchema>;

export const StageSchema = z.object({
  id: lenientId,
  name: z.string(),
  notify: lenientBoolOpt,
  in_leads: lenientBoolOpt,
  in_deals: lenientBoolOpt,
});
export type Stage = z.infer<typeof StageSchema>;

export const WebhookSchema = z.object({
  id: lenientIdDefault,
  name: z.string(),
  url: z.string(),
});
export type Webhook = z.infer<typeof WebhookSchema>;

export const WidgetSettingsSchema = z.object({
  form: lenientBool,
});
export type WidgetSettings = z.infer<typeof WidgetSettingsSchema>;

export const AutoFunnelSchema = z.object({
  id: lenientId,
  name: z.string(),
  status: z.number(),
});
export type AutoFunnel = z.infer<typeof AutoFunnelSchema>;

export const EmployeeSchema = z.object({
  id: lenientId,
  name: z.string(),
  job: opt(z.string()),
  type: opt(z.string()),
  email: opt(z.string()),
  phone: opt(z.string()),
  avatar: opt(z.string()),
  last_project_id: opt(lenientId),
  last_login_at: opt(z.number().int()),
  created_at: opt(z.number().int()),
});
export type Employee = z.infer<typeof EmployeeSchema>;
