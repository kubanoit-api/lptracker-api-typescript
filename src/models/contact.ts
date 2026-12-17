import { z } from "zod";
import { lenientId, lenientIdDefault, opt, optJson, optList } from "../lenient.js";

export const ContactDetailSchema = z.object({
  id: lenientIdDefault,
  type: z.string(),
  data: z.string(),
});
export type ContactDetail = z.infer<typeof ContactDetailSchema>;

export const ContactFieldSchema = z.object({
  id: lenientId,
  name: opt(z.string()),
  type: opt(z.string()),
  value: optJson(),
});
export type ContactField = z.infer<typeof ContactFieldSchema>;

export const ContactSchema = z.object({
  id: lenientId,
  project_id: lenientIdDefault,
  name: opt(z.string()),
  profession: opt(z.string()),
  site: opt(z.string()),
  details: optList(ContactDetailSchema),
  fields: optList(ContactFieldSchema),
  created_at: opt(z.string()),
});
export type Contact = z.infer<typeof ContactSchema>;
