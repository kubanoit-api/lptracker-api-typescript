export const TASK_OPEN = 0;
export const TASK_DONE = 1;
export const VISIBILITY_PRIVATE = 0;
export const VISIBILITY_ALL = 1;
export const VISIBILITY_OBSERVERS = 2;
export const REMIND_NONE = 0;
export const REMIND_ON_TIME = 1;
export const REMIND_HOUR_BEFORE = 2;
export const REMIND_WEEK_BEFORE = 3;

export interface TaskSort {
  created_at?: number;
  updated_at?: number;
}

export interface TaskFilter {
  date_start_from?: number;
  date_start_to?: number;
  date_end_from?: number;
  date_end_to?: number;
  status?: number;
  labels?: number[];
  owners?: number[];
}

export interface TaskList {
  offset?: number;
  limit?: number;
  sort?: TaskSort;
  filter?: TaskFilter;
}
