import { z } from "zod";
import { lenientBool, lenientId, lenientIdDefault, opt, optJson, optList } from "../lenient.js";
import { AuthorSchema, CustomSchema, PaymentSchema } from "./common.js";
import { ContactSchema } from "./contact.js";
import { ViewSchema } from "./view.js";

export const LeadSchema = z.object({
  id: lenientId,
  contact_id: lenientIdDefault,
  name: opt(z.string()),
  deal: lenientBool,
  view: opt(ViewSchema),
  stage_id: lenientIdDefault,
  owner_id: lenientIdDefault,
  custom: optList(CustomSchema),
  payments: optList(PaymentSchema),
  contact: opt(ContactSchema),
  created_at: opt(z.string()),
  lead_date: opt(z.string()),
});
export type Lead = z.infer<typeof LeadSchema>;

export const CommentSchema = z.object({
  id: lenientId,
  text: z.string(),
  created_at: opt(z.string()),
  author: opt(AuthorSchema),
});
export type Comment = z.infer<typeof CommentSchema>;

export const CallOwnerSchema = z.object({
  id: lenientId,
  type: opt(z.string()),
  name: z.string(),
  job: opt(z.string()),
  email: opt(z.string()),
});
export type CallOwner = z.infer<typeof CallOwnerSchema>;

export const CallSchema = z.object({
  linkedid: z.string(),
  time: lenientIdDefault,
  duration: lenientIdDefault,
  type: opt(z.string()),
  disposition: opt(z.string()),
  record: opt(z.string()),
  owner_id: lenientIdDefault,
  owner: opt(CallOwnerSchema),
});
export type Call = z.infer<typeof CallSchema>;

export const ChatMessageSchema = z
  .object({
    date: opt(z.string()),
    autoFunnel: optJson(),
    message: opt(z.string()),
    isIncome: lenientBool,
  })
  .transform(({ autoFunnel, isIncome, ...rest }) => ({ ...rest, auto_funnel: autoFunnel, is_income: isIncome }));
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const LeadFileSchema = z.object({
  id: lenientId,
  name: z.string(),
  ext: opt(z.string()),
  data: opt(z.string()),
});
export type LeadFile = z.infer<typeof LeadFileSchema>;
