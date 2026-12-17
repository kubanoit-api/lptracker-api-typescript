import { describe, expect, test } from "bun:test";
import { AutoFunnelSchema, CustomFieldSchema, EmployeeSchema, ProjectSchema, StageSchema, WebhookSchema, WidgetSettingsSchema } from "./project.js";

describe("project models", () => {
  test("project list from docs", () => {
    const value = ProjectSchema.array().parse([
      { id: 123, name: "Project1", page: "http://project1.ru", domain: "project1.ru" },
      { id: "456", name: "Project2" },
    ]);
    expect(value).toHaveLength(2);
    expect(value[1]!.id).toBe(456);
    expect(value[1]!.page).toBeNull();
  });

  test("customs flags accept int and bool", () => {
    const value = CustomFieldSchema.array().parse([
      { id: "124", name: "Владелец заявки", type: "owner" },
      { id: 4107225, name: "недозвон2", type: "cats", values: ["ндз1", "ндз2"] },
      {
        id: 1045997,
        project_id: 45634,
        name: "Строка из API",
        type: "text",
        show_in_leads: 1,
        show_in_deals: 0,
        is_multi_select: 0,
        is_required: 1,
        description: "Дата рождения",
        is_multi_line: 0,
        categories: [{ name: "First" }, { name: "Foo" }],
      },
    ]);
    expect(value[0]!.show_in_leads).toBeNull();
    expect(value[0]!.categories).toEqual([]);
    expect(value[0]!.values).toEqual([]);
    expect(value[1]!.values).toEqual(["ндз1", "ндз2"]);
    expect(value[2]!.show_in_leads).toBe(true);
    expect(value[2]!.show_in_deals).toBe(false);
    expect(value[2]!.categories).toHaveLength(2);
  });

  test("stage, webhooks, staff, widget and funnels from docs", () => {
    const stages = StageSchema.array().parse([
      { id: 123, name: "Новый лид", notify: false, in_leads: true, in_deals: true },
    ]);
    expect(stages[0]!.notify).toBe(false);

    const hooks = WebhookSchema.array().parse([{ id: 1, name: "default", url: "https://web.hook.org/" }]);
    expect(hooks[0]!.url).toBe("https://web.hook.org/");

    const staff = EmployeeSchema.array().parse([
      { id: 1, name: "Сергей", job: "Директор", type: "main" },
      { id: 457, type: "staff", name: "Иван Петров", job: "Менеджер", email: "ivan@example.com" },
    ]);
    expect(staff[1]!.email).toBe("ivan@example.com");
    expect(staff[0]!.email).toBeNull();

    expect(WidgetSettingsSchema.parse({ form: 0 }).form).toBe(false);
    expect(AutoFunnelSchema.array().parse([{ id: 1, name: "AF", status: -2 }])[0]!.status).toBe(-2);
  });

  test("required name is enforced", () => {
    expect(ProjectSchema.safeParse({ id: 1 }).success).toBe(false);
  });
});
