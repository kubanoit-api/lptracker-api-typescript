import type { CustomValues, Payment } from "../models/index.js";
import type { ContactCreate } from "./contact.js";
import type { ViewSource } from "./view.js";

export interface LeadCreate {
  contact_id?: number;
  contact?: ContactCreate;
  callback?: boolean;
  funnel?: number;
  lead_date?: string;
  deal_date?: string;
  view_id?: number;
  view?: ViewSource;
  custom?: CustomValues;
  payments?: Payment[];
  owner?: number;
}

export interface LeadUpdate {
  name?: string;
  funnel?: number;
  deal_date?: string;
  custom?: CustomValues;
  owner?: number;
}

export interface SourceUpdate {
  source: string;
  campaign?: string;
  keyword?: string;
}

export interface FileUpload {
  name: string;
  mime?: string;
  data: string;
  custom_field_id?: number;
}

export interface MessageFile {
  name: string;
  mime?: string;
  data: string;
}

export type Messenger = "sms" | "email" | "telegram" | "whatsapp" | "avito" | "max" | "max_direct";
export type MessageAuthor = "agent" | "client";

export interface MessageReceive {
  text: string;
  messenger: Messenger;
  user_id?: number;
  bot_id?: number;
  bot_name?: string;
  type_message?: MessageAuthor;
  max_phone?: string;
  files?: MessageFile[];
}

export type DeliveryStatus = "delivered" | "read";

export interface MessageStatus {
  status: DeliveryStatus;
  message_ids?: string[];
  max_chat_id?: string;
  mark_time?: number;
  sender_phone?: string;
  peer_user_id?: string;
}

export interface CategoryInput {
  name: string;
  color?: string;
}

export interface CustomFieldCreate {
  type: string;
  name: string;
  show_in_leads?: boolean;
  show_in_deals?: boolean;
  is_multi_select?: boolean;
  is_required?: boolean;
  description?: string;
  is_multi_line?: boolean;
  categories?: CategoryInput[];
}
