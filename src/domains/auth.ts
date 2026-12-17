import type { Transport } from "../core.js";

export interface AuthSession extends Transport {
  setToken(token: string): void;
}

export function createAuthApi(session: AuthSession) {
  return {
    logout: async (): Promise<void> => {
      await session.requestRaw("POST", "/logout");
      session.setToken("");
    },
  };
}

export type AuthApi = ReturnType<typeof createAuthApi>;
