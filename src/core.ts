import type { z } from "zod";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface RequestOptions {
  body?: unknown;
  query?: string;
}

export interface Transport {
  request<T>(schema: z.ZodType<T>, method: HttpMethod, path: string, options?: RequestOptions): Promise<T>;
  requestRaw(method: HttpMethod, path: string, options?: RequestOptions): Promise<unknown>;
}

export interface Session extends Transport {
  setToken(token: string): void;
}
