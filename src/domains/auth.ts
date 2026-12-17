import { API_VERSION, DEFAULT_SERVICE } from "../constants.js";
import type { Transport } from "../core.js";
import { LoginResultSchema, type LoginResult } from "../models/index.js";

export function createAuthApi(t: Transport) {
  return {
    login: (login: string, password: string, service: string = DEFAULT_SERVICE): Promise<LoginResult> =>
      t.request(LoginResultSchema, "POST", "/login", {
        body: { login, password, service, version: API_VERSION },
      }),
    logout: (): Promise<void> => t.requestRaw("POST", "/logout").then(() => undefined),
  };
}

export type AuthApi = ReturnType<typeof createAuthApi>;
