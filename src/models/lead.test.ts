import { describe, expect, test } from "bun:test";
import { LeadFileSchema, LeadSchema, CallSchema, CommentSchema, ChatMessageSchema } from "./lead.js";

const parse = (text: string): unknown => JSON.parse(text);

describe("lead models", () => {
  test("lead from docs with string and object values", () => {
    const lead = LeadSchema.parse(parse(
      '{"id":1234,"contact_id":"12345","name":"TestLead","view":{"id":43,"source":"Api"},"custom":[{"id":124,"name":"Владелец заявки","type":"owner","value":{"id":100,"type":"main"}},{"id":125,"name":"Шаг воронки","type":"funnel","value":"123"}],"payments":[{"category":"c","purpose":"p","sum":"41"}],"contact":{"id":"12","project_id":123,"details":[{"id":"10","type":"email","data":"a@b.c"}],"created_at":"13.05.17 01:08:14"}}',
    ));
    expect(lead.contact_id).toBe(12345);
    expect(lead.view!.id).toBe(43);
    expect(lead.custom[1]!.value).toBe("123");
    expect(lead.payments[0]!.sum).toBe(41);
    expect(lead.deal).toBe(false);
  });

  test("lead list item with stage null and custom values", () => {
    const leads = LeadSchema.array().parse(parse(
      '[{"id":10035871,"contact_id":8217221,"name":"","deal":true,"view":{"id":105719695,"project_id":53391,"source":"yadnex","campaign":"test","keyword":"Test"},"stage_id":null,"custom":[{"id":946557,"name":"Дата лида","type":"date","value":"04.07.2018 21:12:14"},{"id":946564,"name":"Владелец лида","type":"owner","value":{"id":21712,"type":"staff"}},{"id":946575,"name":"Количество","type":"number","value":"432"}],"created_at":"04.07.2018 21:12","contact":{"id":"12","project_id":123,"details":[{"id":"d","type":"email","data":"a@b.c"}],"fields":[],"created_at":"DD.MM.YY HH:MM:SS","name":"u","site":"example.com"}}]',
    ));
    expect(leads[0]!.deal).toBe(true);
    expect(leads[0]!.stage_id).toBe(0);
    expect(leads[0]!.custom).toHaveLength(3);
    expect(leads[0]!.contact!.details[0]!.id).toBe(0);
  });

  test("calls, comments and chat from docs", () => {
    const calls = CallSchema.array().parse(parse(
      '[{"linkedid":"1700000000.123","time":1700000000,"duration":95,"type":"incomming","disposition":"ANSWER","record":"https://x/y.mp3","owner_id":457,"owner":{"id":457,"type":"staff","name":"Иван Петров","job":"Менеджер","email":"ivan@example.com"}},{"linkedid":"1700000100.124","time":1700000100,"duration":0,"type":"incomming","disposition":"NOANSWER","record":null,"owner_id":null,"owner":null}]',
    ));
    expect(calls[0]!.owner!.email).toBe("ivan@example.com");
    expect(calls[1]!.owner).toBeNull();
    expect(calls[1]!.owner_id).toBe(0);

    const comments = CommentSchema.array().parse(parse('[{"id":"10","text":"Comment Text","created_at":"13.05.17 02:37:02","author":{"id":1,"type":"main"}}]'));
    expect(comments[0]!.author!.type).toBe("main");

    const chat = ChatMessageSchema.array().parse(parse('[{"date":"Thu, 19 May 2022 15:42:01 +0000","autoFunnel":null,"message":"привет","isIncome":false},{"autoFunnel":{"id":3,"name":"AF"},"message":"x","isIncome":true}]'));
    expect(chat[0]!.is_income).toBe(false);
    expect(chat[1]!.auto_funnel).toEqual({ id: 3, name: "AF" });
  });

  test("lead file", () => {
    const file = LeadFileSchema.parse(parse('{"id":1234,"name":"a.jpg","ext":"jpg","data":"aGVsbG8="}'));
    expect(file.data).toBe("aGVsbG8=");
    expect(LeadFileSchema.parse({ id: 1, name: "x" }).data).toBeNull();
  });
});
