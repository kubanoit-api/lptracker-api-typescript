import type { Transport } from "../core.js";
import { type CustomField, CustomFieldSchema } from "../models/index.js";
import type { CategoryInput, CustomFieldCreate } from "../requests/index.js";

export function createCustomFieldsApi(t: Transport) {
  return {
    create: (projectId: number, field: CustomFieldCreate): Promise<CustomField> =>
      t.request(CustomFieldSchema, "POST", `/custom/${projectId}/create`, { body: field }),

    addCategories: (projectId: number, customFieldId: number, categories: CategoryInput[]): Promise<CustomField> =>
      t.request(CustomFieldSchema, "PATCH", `/custom/${projectId}/${customFieldId}/add-category`, {
        body: { categories },
      }),
  };
}

export type CustomFieldsApi = ReturnType<typeof createCustomFieldsApi>;
