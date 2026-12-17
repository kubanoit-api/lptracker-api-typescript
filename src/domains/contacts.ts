import type { Transport } from "../core.js";
import {
  type Contact,
  ContactSchema,
  type ContactDetail,
  ContactDetailSchema,
  type ContactField,
  ContactFieldSchema,
  type Lead,
  LeadSchema,
} from "../models/index.js";
import type { ContactCreate, ContactUpdate } from "../requests/index.js";
import { type ContactSearch, toQuery } from "../queries/index.js";

export function createContactsApi(t: Transport) {
  return {
    search: (search: ContactSearch): Promise<Contact[]> =>
      t.request(ContactSchema.array(), "GET", "/contact/search", { query: toQuery({ ...search }) }),
    create: (contact: ContactCreate): Promise<Contact> => t.request(ContactSchema, "POST", "/contact", { body: contact }),
    get: (contactId: number): Promise<Contact> => t.request(ContactSchema, "GET", `/contact/${contactId}`),
    update: (contactId: number, update: ContactUpdate): Promise<Contact> =>
      t.request(ContactSchema, "PUT", `/contact/${contactId}`, { body: update }),
    delete: (contactId: number): Promise<void> =>
      t.requestRaw("DELETE", `/contact/${contactId}`).then(() => undefined),
    detail: (detailId: number): Promise<ContactDetail> =>
      t.request(ContactDetailSchema, "GET", `/contact/details/${detailId}`),
    updateDetail: (detailId: number, value: string): Promise<ContactDetail> =>
      t.request(ContactDetailSchema, "PUT", `/contact/details/${detailId}`, { body: { value } }),
    deleteDetail: (detailId: number): Promise<void> =>
      t.requestRaw("DELETE", `/contact/details/${detailId}`).then(() => undefined),
    field: (contactId: number, fieldId: number): Promise<ContactField> =>
      t.request(ContactFieldSchema, "GET", `/contact/${contactId}/field/${fieldId}`),
    updateField: (contactId: number, fieldId: number, value: string): Promise<ContactField> =>
      t.request(ContactFieldSchema, "PUT", `/contact/${contactId}/field/${fieldId}`, { body: { value } }),
    clearField: (contactId: number, fieldId: number): Promise<void> =>
      t.requestRaw("DELETE", `/contact/${contactId}/field/${fieldId}`).then(() => undefined),
    leads: (contactId: number): Promise<Lead[]> => t.request(LeadSchema.array(), "GET", `/contact/${contactId}/leads`),
  };
}

export type ContactsApi = ReturnType<typeof createContactsApi>;
