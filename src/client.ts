import type { z } from "zod";
import { API_VERSION, DEFAULT_BASE_URL, DEFAULT_SERVICE, DEFAULT_TIMEOUT_MS } from "./constants.js";
import type { HttpMethod, RequestOptions, Transport } from "./core.js";
import { createAuthApi, type AuthApi } from "./domains/auth.js";
import { createContactsApi, type ContactsApi } from "./domains/contacts.js";
import { createCustomFieldsApi, type CustomFieldsApi } from "./domains/customFields.js";
import { createLabelsApi, type LabelsApi } from "./domains/labels.js";
import { createLeadsApi, type LeadsApi } from "./domains/leads.js";
import { createProjectsApi, type ProjectsApi } from "./domains/projects.js";
import { createStaffApi, type StaffApi } from "./domains/staff.js";
import { createTasksApi, type TasksApi } from "./domains/tasks.js";
import { createViewsApi, type ViewsApi } from "./domains/views.js";
import { ApiError, DecodeError, TransportError } from "./errors.js";
import { excerpt, parseEnvelope } from "./envelope.js";
import { LoginResultSchema, type LoginResult } from "./models/index.js";

export type Fetch = (input: string | URL, init?: RequestInit) => Promise<Response>;

export interface ClientOptions {
  baseUrl?: string;
  timeoutMs?: number;
  fetch?: Fetch;
}

const defaultFetch: Fetch = (input, init) => globalThis.fetch(input, init);
const describe = (error: unknown): string => (error instanceof Error ? error.message : String(error));

export class LpTrackerClient implements Transport {
  readonly auth: AuthApi;
  readonly contacts: ContactsApi;
  readonly customFields: CustomFieldsApi;
  readonly labels: LabelsApi;
  readonly leads: LeadsApi;
  readonly projects: ProjectsApi;
  readonly staff: StaffApi;
  readonly tasks: TasksApi;
  readonly views: ViewsApi;

  private readonly baseUrlValue: string;
  private readonly timeoutMs: number;
  private readonly fetcher: Fetch;
  private tokenValue: string;

  constructor(token: string, options: ClientOptions = {}) {
    this.tokenValue = token;
    this.baseUrlValue = options.baseUrl === undefined ? DEFAULT_BASE_URL : options.baseUrl.replace(/\/+$/, "");
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.fetcher = options.fetch ?? defaultFetch;
    this.auth = createAuthApi(this);
    this.contacts = createContactsApi(this);
    this.customFields = createCustomFieldsApi(this);
    this.labels = createLabelsApi(this);
    this.leads = createLeadsApi(this);
    this.projects = createProjectsApi(this);
    this.staff = createStaffApi(this);
    this.tasks = createTasksApi(this);
    this.views = createViewsApi(this);
  }

  get token(): string {
    return this.tokenValue;
  }

  get baseUrl(): string {
    return this.baseUrlValue;
  }

  setToken(token: string): void {
    this.tokenValue = token;
  }

  static login(
    login: string,
    password: string,
    service: string = DEFAULT_SERVICE,
    options: ClientOptions = {},
  ): Promise<LoginResult> {
    return new LpTrackerClient("", options).request(LoginResultSchema, "POST", "/login", {
      body: { login, password, service, version: API_VERSION },
    });
  }

  async requestRaw(method: HttpMethod, path: string, options: RequestOptions = {}): Promise<unknown> {
    const init: RequestInit = {
      method,
      headers: { "Content-Type": "application/json", token: this.tokenValue },
      signal: AbortSignal.timeout(this.timeoutMs),
    };
    if (options.body !== undefined) {
      init.body = JSON.stringify(options.body);
    }
    const query = options.query === undefined ? "" : `?${options.query}`;
    let response: Response;
    try {
      response = await this.fetcher(`${this.baseUrlValue}${path}${query}`, init);
    } catch (error) {
      throw new TransportError(describe(error), { cause: error });
    }
    const status = response.status;
    let text: string;
    try {
      text = await response.text();
    } catch (error) {
      throw new TransportError(describe(error), { cause: error });
    }
    let result: unknown;
    try {
      result = parseEnvelope(text);
    } catch (error) {
      if (status >= 300 && !(error instanceof ApiError)) {
        throw new TransportError(`http ${status}: ${excerpt(text)}`, { status });
      }
      throw error;
    }
    if (status >= 300) {
      throw new TransportError(`http ${status}: ${excerpt(text)}`, { status });
    }
    return result;
  }

  async request<T>(schema: z.ZodType<T>, method: HttpMethod, path: string, options: RequestOptions = {}): Promise<T> {
    return typed(schema, await this.requestRaw(method, path, options));
  }
}

function typed<T>(schema: z.ZodType<T>, value: unknown): T {
  const parsed = schema.safeParse(value);
  if (parsed.success) {
    return parsed.data;
  }
  const detail = parsed.error.issues
    .map((issue) => `${issue.path.map(String).join(".")}: ${issue.message}`)
    .join("; ");
  throw new DecodeError(detail, excerpt(JSON.stringify(value)));
}
