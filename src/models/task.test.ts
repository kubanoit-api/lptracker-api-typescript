import { describe, expect, test } from "bun:test";
import { TaskSchema } from "./task.js";

describe("task model", () => {
  test("task from docs accepts string and array remind methods", () => {
    const task = TaskSchema.parse(JSON.parse(
      '{"id":3893,"title":"t","text":"x","owner_id":19010,"project_id":649,"date_start":1688896800,"date_end":16999948798,"remind_type":1,"remind_method":"sms,email,popup","lead_id":393989,"visibility":2,"status":1,"observers":[{"id":9,"phone":"79161676999","name":"Иванов Иван","last_project_id":649}],"labels":[{"id":158,"name":"Тестирование","color":"F7F0C5"}]}',
    ));
    expect(task.remind_method).toEqual(["sms", "email", "popup"]);
    expect(task.observers[0]!.id).toBe(9);
    expect(task.observers[0]!.last_project_id).toBe(649);
    const empty = TaskSchema.parse(JSON.parse('{"id":1,"title":"t","owner_id":1,"project_id":1,"remind_method":""}'));
    expect(empty.remind_method).toEqual([]);
    expect(empty.labels).toEqual([]);
    expect(empty.status).toBe(0);
    expect(empty.date_end).toBe(0);
    expect(task.date_end).toBe(16999948798);
  });

  test("unknown remind method is rejected", () => {
    expect(TaskSchema.safeParse({ id: 1, title: "t", remind_method: ["pigeon"] }).success).toBe(false);
    expect(TaskSchema.safeParse({ id: 1, title: "t", remind_method: 5 }).success).toBe(false);
  });
});
