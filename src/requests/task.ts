import type { RemindMethod } from "../models/index.js";

export interface TaskCreate {
  title: string;
  text?: string;
  owner_id: number;
  project_id: number;
  date_start?: number;
  date_end?: number;
  remind_type?: number;
  remind_method?: RemindMethod[];
  lead_id?: number;
  observers?: number[];
  labels?: number[];
  visibility?: number;
}

export interface TaskUpdate {
  title?: string;
  text?: string;
  owner_id?: number;
  project_id?: number;
  date_start?: number;
  date_end?: number;
  remind_type?: number;
  remind_method?: RemindMethod[];
  lead_id?: number;
  observers?: number[];
  labels?: number[];
  visibility?: number;
  status?: number;
}

export interface LabelCreate {
  title: string;
  color: string;
  project_id: number;
}

export interface LabelUpdate {
  title: string;
  color: string;
}
