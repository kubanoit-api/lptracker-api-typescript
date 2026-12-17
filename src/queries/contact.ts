export interface ContactSearch {
  project_id: number;
  phone?: string | string[];
  email?: string | string[];
  max_bot_id?: string;
  max_user_id?: string;
}
