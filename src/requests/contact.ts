import type { FieldValues } from "./common.js";

export interface ContactDetailInput {
  type: string;
  data: string;
  id?: number;
}

export interface ContactCreate {
  project_id: number;
  name?: string;
  profession?: string;
  site?: string;
  details: ContactDetailInput[];
  fields?: FieldValues;
}

export interface ContactUpdate {
  name?: string;
  profession?: string;
  site?: string;
  clear_contacts?: boolean;
  details?: ContactDetailInput[];
  fields?: FieldValues;
}
