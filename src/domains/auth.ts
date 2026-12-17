import { API_VERSION, DEFAULT_SERVICE } from "../constants.js";
import type { Session } from "../core.js";
import { LoginResultSchema, type LoginResult } from "../models/index.js";

export function createAuthApi(session: Session) {
  return {
    async login(login: string, password: string, service: string = DEFAULT_SERVICE): Promise<LoginResult> {
      const result = await session.request(LoginResultSchema, "POST", "/login", {
        body: { login, password, service, version: API_VERSION },
      });
      session.setToken(result.token);
      return result;
    },

    async logout(): Promise<void> {
      await session.requestRaw("POST", "/logout");
      session.setToken("");
    },
  };
}

export type AuthApi = ReturnType<typeof createAuthApi>;
