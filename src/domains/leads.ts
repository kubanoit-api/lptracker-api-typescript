import type { Transport } from "../core.js";
import type { JsonValue } from "../lenient.js";
import {
  type Call,
  CallSchema,
  type ChatMessage,
  ChatMessageSchema,
  type Comment,
  CommentSchema,
  type Custom,
  CustomSchema,
  type Lead,
  LeadFileSchema,
  type LeadFile,
  LeadSchema,
  type Payment,
} from "../models/index.js";
import { type LeadList, toQuery } from "../queries/index.js";
import type { FileUpload, LeadCreate, LeadUpdate, MessageReceive, MessageStatus, SourceUpdate } from "../requests/index.js";

export function createLeadsApi(t: Transport) {
  return {
    create: (lead: LeadCreate): Promise<Lead> => t.request(LeadSchema, "POST", "/lead", { body: lead }),

    get: (leadId: number): Promise<Lead> => t.request(LeadSchema, "GET", `/lead/${leadId}`),

    list: (projectId: number, list: LeadList = {}): Promise<Lead[]> =>
      t.request(LeadSchema.array(), "GET", `/lead/${projectId}/list`, { query: toQuery({ ...list }) }),

    update: (leadId: number, update: LeadUpdate): Promise<Lead> =>
      t.request(LeadSchema, "PUT", `/lead/${leadId}`, { body: update }),

    delete: (leadId: number): Promise<void> => t.requestRaw("DELETE", `/lead/${leadId}`).then(() => undefined),

    call: (leadId: number): Promise<void> => t.requestRaw("POST", `/lead/${leadId}/call`).then(() => undefined),

    calls: (leadId: number): Promise<Call[]> => t.request(CallSchema.array(), "GET", `/lead/${leadId}/calls`),

    comments: (leadId: number): Promise<Comment[]> =>
      t.request(CommentSchema.array(), "GET", `/lead/${leadId}/comments`),

    addComment: (leadId: number, text: string): Promise<Comment> =>
      t.request(CommentSchema, "POST", `/lead/${leadId}/comment`, { body: { text } }),

    addPayment: (leadId: number, payment: Payment): Promise<Lead> =>
      t.request(LeadSchema, "POST", `/lead/${leadId}/payment`, { body: payment }),

    custom: (leadId: number, customFieldId: number): Promise<Custom> =>
      t.request(CustomSchema, "GET", `/lead/${leadId}/custom/${customFieldId}`),

    setCustom: (leadId: number, customFieldId: number, value: JsonValue): Promise<Custom> =>
      t.request(CustomSchema, "PUT", `/lead/${leadId}/custom/${customFieldId}`, { body: { value } }),

    clearCustom: (leadId: number, customFieldId: number): Promise<void> =>
      t.requestRaw("DELETE", `/lead/${leadId}/custom/${customFieldId}`).then(() => undefined),

    uploadFile: (leadId: number, file: FileUpload): Promise<void> =>
      t.requestRaw("POST", `/lead/${leadId}/file`, { body: file }).then(() => undefined),

    file: (leadId: number, customFieldId: number, fileId: number): Promise<LeadFile> =>
      t.request(LeadFileSchema, "GET", `/lead/${leadId}/custom/${customFieldId}/file/${fileId}`),

    setStage: (leadId: number, stageId: number): Promise<Lead> =>
      t.request(LeadSchema, "PUT", `/lead/${leadId}/funnel`, { body: { funnel: stageId } }),

    setOwner: (leadId: number, ownerId: number): Promise<Lead> =>
      t.request(LeadSchema, "PUT", `/lead/${leadId}/owner`, { body: { owner: ownerId } }),

    setSource: (leadId: number, source: SourceUpdate): Promise<Lead> =>
      t.request(LeadSchema, "PUT", `/lead/${leadId}/source`, { body: source }),

    chatHistory: (leadId: number): Promise<ChatMessage[]> =>
      t.request(ChatMessageSchema.array(), "GET", `/lead/chatHistory/${leadId}`),

    receiveMessage: (leadId: number, message: MessageReceive): Promise<unknown> =>
      t.requestRaw("POST", `/lead/messageReceive/${leadId}`, { body: message }),

    messageStatus: (status: MessageStatus): Promise<unknown> =>
      t.requestRaw("POST", "/max/messageStatus", { body: status }),
  };
}

export type LeadsApi = ReturnType<typeof createLeadsApi>;
