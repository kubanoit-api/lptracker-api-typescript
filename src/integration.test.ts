import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { LpTrackerClient } from "./client.js";
import { ApiError } from "./errors.js";

const env = process.env;
const login = env.LPTRACKER_LOGIN ?? "";
const password = env.LPTRACKER_PASSWORD ?? "";
const token = env.LPTRACKER_TOKEN ?? "";
const enabled = (login !== "" && password !== "") || token !== "";

describe.skipIf(!enabled)("live API", () => {
  let client: LpTrackerClient | undefined;

  beforeAll(() => {
    client = token !== "" ? new LpTrackerClient({ token }) : new LpTrackerClient({ login, password, service: "lptracker-api-typescript integration test" });
  });

  afterAll(async () => {
    if (client === undefined) return;
    try {
      await client.auth.logout();
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
    }
  });

  test("projects.list", async () => {
    const projects = await client!.projects.list();
    expect(Array.isArray(projects)).toBe(true);
    for (const project of projects) {
      expect(project.id).toBeDefined();
      expect(typeof project.name).toBe("string");
    }
  }, 30_000);

  test("staff.list", async () => {
    const staff = await client!.staff.list();
    expect(Array.isArray(staff)).toBe(true);
    for (const member of staff) {
      expect(member.id).toBeDefined();
    }
  }, 30_000);
});
