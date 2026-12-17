import { z } from "zod";
import type { Transport } from "../core.js";
import { type Employee, EmployeeSchema } from "../models/index.js";

export function createStaffApi(t: Transport) {
  return {
    list: (): Promise<Employee[]> => t.request(z.array(EmployeeSchema), "GET", "/staff"),
  };
}

export type StaffApi = ReturnType<typeof createStaffApi>;
