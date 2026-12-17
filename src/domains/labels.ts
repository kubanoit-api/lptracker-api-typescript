import type { Transport } from "../core.js";
import { type Label, LabelSchema } from "../models/index.js";
import type { LabelCreate, LabelUpdate } from "../requests/index.js";

export function createLabelsApi(t: Transport) {
  return {
    list: (projectId: number): Promise<Label[]> => t.request(LabelSchema.array(), "GET", `/label/${projectId}/list`),
    create: (label: LabelCreate): Promise<Label> => t.request(LabelSchema, "POST", "/label", { body: label }),
    update: (labelId: number, update: LabelUpdate): Promise<Label> =>
      t.request(LabelSchema, "PUT", `/label/${labelId}`, { body: update }),
    delete: (labelId: number): Promise<void> => t.requestRaw("DELETE", `/label/${labelId}`).then(() => undefined),
  };
}

export type LabelsApi = ReturnType<typeof createLabelsApi>;
