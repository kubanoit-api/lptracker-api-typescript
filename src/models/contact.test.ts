import { describe, expect, test } from "bun:test";
import { ContactSchema } from "./contact.js";

describe("contact models", () => {
  test("contact from docs with string ids", () => {
    const contact = ContactSchema.parse({
      id: 12345,
      project_id: 123,
      name: "Алексей",
      profession: "Менеджер",
      details: [{ id: "10", type: "email", data: "email@example.com" }],
      fields: [{ id: "12", name: "field1", type: "string", value: "someText" }],
      created_at: "13.05.17 01:08:14",
    });
    expect(contact.fields[0]!.id).toBe(12);
    expect(contact.details[0]!.id).toBe(10);
  });

  test("missing collections default to empty", () => {
    const contact = ContactSchema.parse({ id: 1 });
    expect(contact.project_id).toBe(0);
    expect(contact.details).toEqual([]);
    expect(contact.fields).toEqual([]);
    expect(contact.name).toBeNull();
  });
});
