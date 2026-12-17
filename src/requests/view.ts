import type { JsonValue } from "../lenient.js";

export interface ViewSource {
  source?: string;
  campaign?: string;
  keyword?: string;
  page?: string;
}

export interface ViewCreate extends ViewSource {
  project_id: number;
  seo_system?: string;
  referer?: string;
  visitor?: JsonValue;
  real_visitor?: JsonValue;
}

export interface ViewUpdate extends ViewSource {
  seo_system?: string;
  referer?: string;
}
