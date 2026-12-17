import { z } from "zod";
import { lenientIdDefault, opt, optJson } from "../lenient.js";

export const ViewSchema = z.object({
  id: lenientIdDefault,
  project_id: lenientIdDefault,
  uuid: opt(z.string()),
  ym_client_id: opt(z.string()),
  ga_client_id: opt(z.string()),
  source: opt(z.string()),
  campaign: opt(z.string()),
  keyword: opt(z.string()),
  seo_system: opt(z.string()),
  page: opt(z.string()),
  referer: opt(z.string()),
  visitor: optJson(),
  real_visitor: optJson(),
});
export type View = z.infer<typeof ViewSchema>;
