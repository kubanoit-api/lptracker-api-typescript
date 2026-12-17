export const SORT_DESC = 3;
export const SORT_ASC = 4;

export interface LeadSort {
  created_at?: number;
  updated_at?: number;
}

export interface LeadFilter {
  created_at_from?: number;
  created_at_to?: number;
  updated_at_from?: number;
  updated_at_to?: number;
  stage_at_from?: number;
  stage_at_to?: number;
  telegram_id?: number;
}

export interface LeadList {
  offset?: number;
  limit?: number;
  sort?: LeadSort;
  filter?: LeadFilter;
  is_deal?: boolean;
}
