import type { Transport } from "../core.js";
import { type Task, TaskSchema } from "../models/index.js";
import { type TaskList, toQuery } from "../queries/index.js";
import type { TaskCreate, TaskUpdate } from "../requests/index.js";

export function createTasksApi(t: Transport) {
  return {
    list: (projectId: number, list: TaskList = {}): Promise<Task[]> =>
      t.request(TaskSchema.array(), "GET", `/task/${projectId}/list`, { query: toQuery({ ...list }) }),
    get: (taskId: number): Promise<Task> => t.request(TaskSchema, "GET", `/task/${taskId}`),
    create: (task: TaskCreate): Promise<Task> => t.request(TaskSchema, "POST", "/task", { body: task }),
    update: (taskId: number, update: TaskUpdate): Promise<Task> =>
      t.request(TaskSchema, "PUT", `/task/${taskId}`, { body: update }),
    delete: (taskId: number): Promise<void> => t.requestRaw("DELETE", `/task/${taskId}`).then(() => undefined),
  };
}

export type TasksApi = ReturnType<typeof createTasksApi>;
