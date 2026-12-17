import { z } from "zod";
import type { Transport } from "../core.js";
import {
  type AutoFunnel,
  AutoFunnelSchema,
  type ContactField,
  ContactFieldSchema,
  type CustomField,
  CustomFieldSchema,
  type Project,
  ProjectSchema,
  type Stage,
  StageSchema,
  type Webhook,
  WebhookSchema,
  type WidgetSettings,
  WidgetSettingsSchema,
} from "../models/index.js";
import type { CallbackUrl } from "../requests/index.js";

export function createProjectsApi(t: Transport) {
  return {
    list: (): Promise<Project[]> => t.request(z.array(ProjectSchema), "GET", "/projects"),
    get: (projectId: number): Promise<Project> => t.request(ProjectSchema, "GET", `/project/${projectId}`),
    customs: (projectId: number): Promise<CustomField[]> =>
      t.request(z.array(CustomFieldSchema), "GET", `/project/${projectId}/customs`),
    fields: (projectId: number): Promise<ContactField[]> =>
      t.request(z.array(ContactFieldSchema), "GET", `/project/${projectId}/fields`),
    stages: (projectId: number): Promise<Stage[]> =>
      t.request(z.array(StageSchema), "GET", `/project/${projectId}/funnel`),
    stage: (projectId: number, stageId: number): Promise<Stage> =>
      t.request(StageSchema, "GET", `/project/${projectId}/funnel/${stageId}`),
    callbackUrls: (projectId: number): Promise<Webhook[]> =>
      t.request(z.array(WebhookSchema), "GET", `/project/${projectId}/callback-url`),
    setCallbackUrl: (projectId: number, callback: CallbackUrl): Promise<void> =>
      t.requestRaw("PUT", `/project/${projectId}/callback-url`, { body: callback }).then(() => undefined),
    crmCallbackUrls: (projectId: number): Promise<Webhook[]> =>
      t.request(z.array(WebhookSchema), "GET", `/project/${projectId}/project-callback-url`),
    setCrmCallbackUrl: (projectId: number, callback: CallbackUrl): Promise<void> =>
      t.requestRaw("PUT", `/project/${projectId}/project-callback-url`, { body: callback }).then(() => undefined),
    widgetSettings: (projectId: number): Promise<WidgetSettings> =>
      t.request(WidgetSettingsSchema, "GET", `/project/${projectId}/widget`),
    updateWidgetSettings: (projectId: number, settings: WidgetSettings): Promise<WidgetSettings> =>
      t.request(WidgetSettingsSchema, "PUT", `/project/${projectId}/widget`, { body: settings }),
    autofunnels: (projectId: number): Promise<AutoFunnel[]> =>
      t.request(z.array(AutoFunnelSchema), "GET", `/project/${projectId}/autofunnels`),
    updateAutofunnel: (projectId: number, autofunnelId: number, status: number): Promise<AutoFunnel> =>
      t.request(AutoFunnelSchema, "PATCH", `/project/${projectId}/autofunnels/${autofunnelId}`, {
        body: { status },
      }),
  };
}

export type ProjectsApi = ReturnType<typeof createProjectsApi>;
