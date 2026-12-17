import type { Transport } from "../core.js";
import { type View, ViewSchema } from "../models/index.js";
import type { ViewCreate, ViewUpdate } from "../requests/index.js";

export function createViewsApi(t: Transport) {
  return {
    create: (view: ViewCreate): Promise<View> => t.request(ViewSchema, "POST", "/view", { body: view }),
    get: (viewId: string | number): Promise<View> => t.request(ViewSchema, "GET", `/view/${viewId}`),
    update: (viewId: string | number, update: ViewUpdate): Promise<View> =>
      t.request(ViewSchema, "PUT", `/view/${viewId}`, { body: update }),
    delete: (viewId: string | number): Promise<void> =>
      t.requestRaw("DELETE", `/view/${viewId}`).then(() => undefined),
  };
}

export type ViewsApi = ReturnType<typeof createViewsApi>;
