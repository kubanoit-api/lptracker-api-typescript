import { describe, expect, test } from "bun:test";
import { type Fetch, LpTrackerClient } from "./client.js";
import { ApiError, DecodeError, TransportError } from "./errors.js";
import { SORT_DESC } from "./queries/index.js";

interface Reply {
  status?: number;
  body: string;
}

interface Sent {
  url: string;
  init: RequestInit;
}

function stubFetch(replies: Reply[]) {
  const sent: Sent[] = [];
  const fetch = (async (input: string | URL, init?: RequestInit) => {
    sent.push({ url: String(input), init: init ?? {} });
    const reply = replies.shift() ?? { body: "" };
    return new Response(reply.body, { status: reply.status ?? 200 });
  }) as Fetch;
  return { fetch, sent };
}

const ok = (result: unknown) => ({ body: JSON.stringify({ status: "success", result }) });
const LOGIN = ok({ token: "fresh" });

function clientWith(replies: Reply[], credentials: ConstructorParameters<typeof LpTrackerClient>[0] = { token: "tok" }) {
  const stub = stubFetch(replies);
  const client = new LpTrackerClient(credentials, { baseUrl: "https://example.test/", fetch: stub.fetch });
  return { client, ...stub };
}

const routes = (sent: Sent[]) => sent.map((s) => `${s.init.method} ${s.url}`);

describe("LpTrackerClient", () => {
  test("sends token header, unwraps envelope and parses with schema", async () => {
    const { client, sent } = clientWith([ok([{ id: 1, name: "P" }])]);
    expect(await client.projects.list()).toEqual([{ id: 1, name: "P", page: null, domain: null }]);
    expect(sent[0]!.url).toBe("https://example.test/projects");
    expect(sent[0]!.init.method).toBe("GET");
    expect((sent[0]!.init.headers as Record<string, string>).token).toBe("tok");
    expect(sent[0]!.init.body).toBeUndefined();
  });

  test("login and password in constructor log in on first request", async () => {
    const { client, sent } = clientWith([LOGIN, ok([])], { login: "a@b.c", password: "pw", service: "My bot" });
    expect(client.token).toBe("");
    expect(await client.projects.list()).toEqual([]);
    expect(routes(sent)).toEqual(["POST https://example.test/login", "GET https://example.test/projects"]);
    expect(JSON.parse(sent[0]!.init.body as string)).toEqual({ login: "a@b.c", password: "pw", service: "My bot", version: "1.0" });
    expect((sent[1]!.init.headers as Record<string, string>).token).toBe("fresh");
    expect(client.token).toBe("fresh");
  });

  test("concurrent first requests share one login", async () => {
    const { client, sent } = clientWith([LOGIN, ok([]), ok([])], { login: "a@b.c", password: "pw" });
    await Promise.all([client.projects.list(), client.staff.list()]);
    expect(routes(sent)).toEqual(["POST https://example.test/login", "GET https://example.test/projects", "GET https://example.test/staff"]);
  });

  test("logout clears the token so the next request logs in again", async () => {
    const { client, sent } = clientWith([LOGIN, ok(true), LOGIN, ok([])], { login: "a@b.c", password: "pw" });
    await client.auth.logout();
    expect(client.token).toBe("");
    await client.projects.list();
    expect(routes(sent)).toEqual([
      "POST https://example.test/login",
      "POST https://example.test/logout",
      "POST https://example.test/login",
      "GET https://example.test/projects",
    ]);
  });

  test("auth.login and auth.logout are plain endpoints", async () => {
    const { client, sent } = clientWith([ok({ token: "x" }), ok(true)]);
    expect(await client.auth.login("a@b.c", "pw")).toEqual({ token: "x", account_id: null, expires_at: null });
    expect(client.token).toBe("x");
    await client.auth.logout();
    expect(routes(sent)).toEqual(["POST https://example.test/login", "POST https://example.test/logout"]);
  });

  test("api error envelope is thrown", async () => {
    const { client } = clientWith([{ body: JSON.stringify({ status: "error", errors: [{ code: 404, message: "not found" }] }) }]);
    const error = await client.projects.get(1).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe(404);
    expect((error as ApiError).kind()).toBe("not_found");
  });

  test("http 503 and rate limited envelope are ApiError", async () => {
    const limited = { body: JSON.stringify({ status: "error", errors: [{ code: 503, message: "slow" }] }) };
    const first = await clientWith([limited]).client.projects.list().catch((e: unknown) => e);
    expect((first as ApiError).isRateLimited()).toBe(true);
    const second = await clientWith([{ status: 503, body: limited.body }]).client.projects.list().catch((e: unknown) => e);
    expect((second as ApiError).isRateLimited()).toBe(true);
    expect((second as ApiError).code).toBe(503);
  });

  test("non-success without error envelope is TransportError with the http status", async () => {
    const json = await clientWith([{ status: 500, body: '"oops"' }]).client.staff.list().catch((e: unknown) => e);
    expect(json).toBeInstanceOf(TransportError);
    expect((json as TransportError).status).toBe(500);
    expect((json as TransportError).kind()).toBe("server");
    const html = await clientWith([{ status: 502, body: "<h1>502 Bad Gateway</h1>" }]).client.staff.list().catch((e: unknown) => e);
    expect(html).toBeInstanceOf(TransportError);
    expect((html as TransportError).status).toBe(502);
    expect((html as TransportError).message).toContain("502 Bad Gateway");
  });

  test("success with non-json body is DecodeError", async () => {
    const { client } = clientWith([{ status: 200, body: "<html>oops</html>" }]);
    const error = await client.staff.list().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(DecodeError);
  });

  test("unauthorized clears the token so the next request logs in again", async () => {
    const denied = { body: JSON.stringify({ status: "error", errors: [{ code: 401, message: "not authorized" }] }) };
    const { client, sent } = clientWith([denied, LOGIN, ok([])], { login: "a@b.c", password: "pw" });
    client.setToken("stale");
    const error = await client.projects.list().catch((e: unknown) => e);
    expect((error as ApiError).isUnauthorized()).toBe(true);
    expect(client.token).toBe("");
    expect(await client.projects.list()).toEqual([]);
    expect(routes(sent)).toEqual(["GET https://example.test/projects", "POST https://example.test/login", "GET https://example.test/projects"]);
  });

  test("unauthorized with a token-only client keeps the token", async () => {
    const { client } = clientWith([{ body: JSON.stringify({ status: "error", errors: [{ code: 401, message: "not authorized" }] }) }]);
    const error = await client.projects.list().catch((e: unknown) => e);
    expect((error as ApiError).isUnauthorized()).toBe(true);
    expect(client.token).toBe("tok");
  });

  test("network failure is TransportError", async () => {
    const fetch = (async () => {
      throw new TypeError("connection refused");
    }) as unknown as Fetch;
    const client = new LpTrackerClient({ token: "tok" }, { fetch });
    const error = await client.projects.list().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(TransportError);
    expect((error as TransportError).kind()).toBeUndefined();
  });

  test("schema mismatch is DecodeError", async () => {
    const { client } = clientWith([ok([{ id: "1" }])]);
    const error = await client.projects.list().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(DecodeError);
    expect((error as DecodeError).body).toContain('"id":"1"');
  });

  test("requestRaw passes query through", async () => {
    const { client, sent } = clientWith([{ body: "[1,2,3]" }]);
    expect(await client.requestRaw("GET", "/anything", { query: "a=1&b=2" })).toEqual([1, 2, 3]);
    expect(sent[0]!.url).toBe("https://example.test/anything?a=1&b=2");
  });
});

describe("projects", () => {
  test("routes", async () => {
    const { client, sent } = clientWith([ok([]), ok({ id: 1, name: "P" }), ok([]), ok([]), ok([]), ok({ id: 2, name: "s" }), ok([]), ok([]), ok({ form: 1 }), ok({ form: 1 }), ok([]), ok({ id: 2, name: "a", status: 1 })]);
    await client.projects.list();
    await client.projects.get(1);
    await client.projects.customs(1);
    await client.projects.fields(1);
    await client.projects.stages(1);
    await client.projects.stage(1, 2);
    await client.projects.callbackUrls(1);
    await client.projects.crmCallbackUrls(1);
    await client.projects.widgetSettings(1);
    await client.projects.updateWidgetSettings(1, { form: true });
    await client.projects.autofunnels(1);
    await client.projects.updateAutofunnel(1, 2, 1);
    expect(routes(sent)).toEqual([
      "GET https://example.test/projects",
      "GET https://example.test/project/1",
      "GET https://example.test/project/1/customs",
      "GET https://example.test/project/1/fields",
      "GET https://example.test/project/1/funnel",
      "GET https://example.test/project/1/funnel/2",
      "GET https://example.test/project/1/callback-url",
      "GET https://example.test/project/1/project-callback-url",
      "GET https://example.test/project/1/widget",
      "PUT https://example.test/project/1/widget",
      "GET https://example.test/project/1/autofunnels",
      "PATCH https://example.test/project/1/autofunnels/2",
    ]);
    expect(sent[9]!.init.body).toBe('{"form":true}');
    expect(sent[11]!.init.body).toBe('{"status":1}');
  });

  test("callback url bodies", async () => {
    const { client, sent } = clientWith([ok(null), ok(null)]);
    await client.projects.setCallbackUrl(1, { url: "https://x.test/hook", name: "n" });
    await client.projects.setCrmCallbackUrl(1, { url: "https://x.test/crm" });
    expect(routes(sent)).toEqual(["PUT https://example.test/project/1/callback-url", "PUT https://example.test/project/1/project-callback-url"]);
    expect(sent[0]!.init.body).toBe('{"url":"https://x.test/hook","name":"n"}');
    expect(sent[1]!.init.body).toBe('{"url":"https://x.test/crm"}');
  });

  test("staff", async () => {
    const { client, sent } = clientWith([ok([])]);
    await client.staff.list();
    expect(routes(sent)).toEqual(["GET https://example.test/staff"]);
  });
});

describe("contacts", () => {
  test("search serializes php-style query", async () => {
    const { client, sent } = clientWith([ok([]), ok([])]);
    await client.contacts.search({ project_id: 123, phone: "+7 (900) 000-00-00" });
    await client.contacts.search({ project_id: 123, phone: ["+79000000001", "+79000000002"], email: ["a@b.c"] });
    expect(sent[0]!.url).toBe("https://example.test/contact/search?phone=%2B7+%28900%29+000-00-00&project_id=123");
    expect(sent[1]!.url).toBe(
      "https://example.test/contact/search?email%5B%5D=a%40b.c&phone%5B%5D=%2B79000000001&phone%5B%5D=%2B79000000002&project_id=123",
    );
  });

  test("routes and bodies", async () => {
    const { client, sent } = clientWith([ok({ id: 5 }), ok({ id: 5 }), ok({ id: 5 }), ok(null), ok({ type: "phone", data: "+7" }), ok({ type: "phone", data: "+8" }), ok(null), ok({ id: 3, value: "v" }), ok({ id: 3, value: "v" }), ok(null), ok([])]);
    await client.contacts.create({ project_id: 123, name: "Алексей", details: [{ type: "email", data: "email@example.com" }], fields: { "12": "someText" } });
    await client.contacts.get(5);
    await client.contacts.update(5, { clear_contacts: true });
    await client.contacts.delete(5);
    await client.contacts.detail(10);
    await client.contacts.updateDetail(10, "+8");
    await client.contacts.deleteDetail(10);
    await client.contacts.field(5, 3);
    await client.contacts.updateField(5, 3, "v");
    await client.contacts.clearField(5, 3);
    await client.contacts.leads(5);
    expect(routes(sent)).toEqual([
      "POST https://example.test/contact",
      "GET https://example.test/contact/5",
      "PUT https://example.test/contact/5",
      "DELETE https://example.test/contact/5",
      "GET https://example.test/contact/details/10",
      "PUT https://example.test/contact/details/10",
      "DELETE https://example.test/contact/details/10",
      "GET https://example.test/contact/5/field/3",
      "PUT https://example.test/contact/5/field/3",
      "DELETE https://example.test/contact/5/field/3",
      "GET https://example.test/contact/5/leads",
    ]);
    expect(JSON.parse(sent[0]!.init.body as string)).toEqual({
      project_id: 123,
      name: "Алексей",
      details: [{ type: "email", data: "email@example.com" }],
      fields: { "12": "someText" },
    });
    expect(sent[2]!.init.body).toBe('{"clear_contacts":true}');
    expect(sent[5]!.init.body).toBe('{"value":"+8"}');
    expect(sent[8]!.init.body).toBe('{"value":"v"}');
  });
});

describe("tasks and labels", () => {
  test("list query matches docs curl", async () => {
    const { client, sent } = clientWith([ok([])]);
    await client.tasks.list(649, { filter: { date_end_from: 1688855604, labels: [157, 158], owners: [19010] } });
    expect(sent[0]!.url).toBe(
      "https://example.test/task/649/list?filter%5Bdate_end_from%5D=1688855604&filter%5Blabels%5D%5B%5D=157&filter%5Blabels%5D%5B%5D=158&filter%5Bowners%5D%5B%5D=19010",
    );
  });

  test("task routes and bodies", async () => {
    const { client, sent } = clientWith([ok({ id: 1, title: "t" }), ok({ id: 1, title: "t" }), ok({ id: 1, title: "t" }), ok(null)]);
    await client.tasks.create({ title: "t", owner_id: 1, project_id: 1, remind_type: 2, remind_method: ["popup"] });
    await client.tasks.get(1);
    await client.tasks.update(1, { status: 1 });
    await client.tasks.delete(1);
    expect(routes(sent)).toEqual([
      "POST https://example.test/task",
      "GET https://example.test/task/1",
      "PUT https://example.test/task/1",
      "DELETE https://example.test/task/1",
    ]);
    expect(sent[0]!.init.body).toBe('{"title":"t","owner_id":1,"project_id":1,"remind_type":2,"remind_method":["popup"]}');
    expect(sent[2]!.init.body).toBe('{"status":1}');
  });

  test("label routes and bodies", async () => {
    const { client, sent } = clientWith([ok({ id: 1, name: "x" }), ok([]), ok({ id: 1, name: "x" }), ok(null)]);
    await client.labels.create({ title: "Очень важно", color: "DCEBD8", project_id: 649 });
    await client.labels.list(649);
    await client.labels.update(1, { title: "Важно", color: "D2E4EB" });
    await client.labels.delete(1);
    expect(routes(sent)).toEqual([
      "POST https://example.test/label",
      "GET https://example.test/label/649/list",
      "PUT https://example.test/label/1",
      "DELETE https://example.test/label/1",
    ]);
    expect(sent[0]!.init.body).toBe('{"title":"Очень важно","color":"DCEBD8","project_id":649}');
    expect(sent[2]!.init.body).toBe('{"title":"Важно","color":"D2E4EB"}');
  });
});

describe("views", () => {
  test("routes and bodies", async () => {
    const { client, sent } = clientWith([ok({ id: 1 }), ok({ id: 1 }), ok({ id: 1 }), ok(null)]);
    await client.views.create({ project_id: 123, source: "SomeSource", campaign: "SomeCampaign", keyword: "SomeKeyword" });
    await client.views.get("123e4567-e89b-12d3-a456-426655440000");
    await client.views.update(7, { keyword: "k" });
    await client.views.delete(7);
    expect(routes(sent)).toEqual([
      "POST https://example.test/view",
      "GET https://example.test/view/123e4567-e89b-12d3-a456-426655440000",
      "PUT https://example.test/view/7",
      "DELETE https://example.test/view/7",
    ]);
    expect(sent[0]!.init.body).toBe('{"project_id":123,"source":"SomeSource","campaign":"SomeCampaign","keyword":"SomeKeyword"}');
    expect(sent[2]!.init.body).toBe('{"keyword":"k"}');
  });
});

describe("leads", () => {
  test("create serializes body", async () => {
    const { client, sent } = clientWith([ok({ id: 1 })]);
    await client.leads.create({
      contact_id: 12345,
      callback: false,
      funnel: 123,
      view: { source: "Api", campaign: "CampaignName", keyword: "keywordName" },
      custom: { "1671502": { address: "Москва, Россия", coords: { lat: 1, lng: 1 } } },
      payments: [{ category: "c", purpose: "p", sum: 123.12 }],
      owner: 0,
    });
    expect(JSON.parse(sent[0]!.init.body as string)).toEqual({
      contact_id: 12345,
      callback: false,
      funnel: 123,
      view: { source: "Api", campaign: "CampaignName", keyword: "keywordName" },
      custom: { "1671502": { address: "Москва, Россия", coords: { lat: 1, lng: 1 } } },
      payments: [{ category: "c", purpose: "p", sum: 123.12 }],
      owner: 0,
    });
  });

  test("list query matches docs curl", async () => {
    const { client, sent } = clientWith([ok([])]);
    await client.leads.list(1, { offset: 10, limit: 1, sort: { updated_at: SORT_DESC }, filter: { created_at_from: 1535529725 } });
    expect(sent[0]!.url).toBe(
      "https://example.test/lead/1/list?filter%5Bcreated_at_from%5D=1535529725&limit=1&offset=10&sort%5Bupdated_at%5D=3",
    );
  });

  test("routes and bodies", async () => {
    const { client, sent } = clientWith([
      ok({ id: 9 }),
      ok({ id: 9 }),
      ok(null),
      ok([]),
      ok([{ id: 1, text: "hi" }]),
      ok({ id: 1, text: "hi" }),
      ok({ id: 9 }),
      ok({ id: 5, value: "v" }),
      ok({ id: 5, value: "v" }),
      ok(null),
      ok(null),
      ok({ id: 1, name: "f", ext: "txt", data: "aGk=" }),
      ok({ id: 9 }),
      ok({ id: 9 }),
      ok({ id: 9 }),
      ok([]),
      ok(null),
      ok(null),
      ok(null),
    ]);
    await client.leads.get(9);
    await client.leads.update(9, { name: "NewLead" });
    await client.leads.call(9);
    await client.leads.calls(9);
    await client.leads.comments(9);
    await client.leads.addComment(9, "hi");
    await client.leads.addPayment(9, { category: "c", purpose: "p", sum: 1 });
    await client.leads.custom(9, 5);
    await client.leads.setCustom(9, 5, "v");
    await client.leads.clearCustom(9, 5);
    await client.leads.uploadFile(9, { name: "a.txt", data: "aGk=", custom_field_id: 5 });
    await client.leads.file(9, 5, 1);
    await client.leads.setStage(9, 3);
    await client.leads.setOwner(9, 2);
    await client.leads.setSource(9, { source: "Api" });
    await client.leads.chatHistory(9);
    await client.leads.receiveMessage(9, { text: "Привет", messenger: "max_direct", type_message: "client" });
    await client.leads.messageStatus({ status: "read", max_chat_id: "123456789", mark_time: 1772000000000 });
    await client.leads.delete(9);
    expect(routes(sent)).toEqual([
      "GET https://example.test/lead/9",
      "PUT https://example.test/lead/9",
      "POST https://example.test/lead/9/call",
      "GET https://example.test/lead/9/calls",
      "GET https://example.test/lead/9/comments",
      "POST https://example.test/lead/9/comment",
      "POST https://example.test/lead/9/payment",
      "GET https://example.test/lead/9/custom/5",
      "PUT https://example.test/lead/9/custom/5",
      "DELETE https://example.test/lead/9/custom/5",
      "POST https://example.test/lead/9/file",
      "GET https://example.test/lead/9/custom/5/file/1",
      "PUT https://example.test/lead/9/funnel",
      "PUT https://example.test/lead/9/owner",
      "PUT https://example.test/lead/9/source",
      "GET https://example.test/lead/chatHistory/9",
      "POST https://example.test/lead/messageReceive/9",
      "POST https://example.test/max/messageStatus",
      "DELETE https://example.test/lead/9",
    ]);
    expect(sent[5]!.init.body).toBe('{"text":"hi"}');
    expect(sent[8]!.init.body).toBe('{"value":"v"}');
    expect(sent[10]!.init.body).toBe('{"name":"a.txt","data":"aGk=","custom_field_id":5}');
    expect(sent[12]!.init.body).toBe('{"funnel":3}');
    expect(sent[13]!.init.body).toBe('{"owner":2}');
    expect(sent[16]!.init.body).toBe('{"text":"Привет","messenger":"max_direct","type_message":"client"}');
    expect(sent[17]!.init.body).toBe('{"status":"read","max_chat_id":"123456789","mark_time":1772000000000}');
  });

  test("custom field routes", async () => {
    const { client, sent } = clientWith([ok({ id: 1 }), ok({ id: 1 })]);
    await client.customFields.create(123, { type: "cats", name: "Откуда узнал", categories: [{ name: "Яндекс" }] });
    await client.customFields.addCategories(123, 1, [{ name: "Foo" }]);
    expect(routes(sent)).toEqual(["POST https://example.test/custom/123/create", "PATCH https://example.test/custom/123/1/add-category"]);
    expect(sent[0]!.init.body).toBe('{"type":"cats","name":"Откуда узнал","categories":[{"name":"Яндекс"}]}');
    expect(sent[1]!.init.body).toBe('{"categories":[{"name":"Foo"}]}');
  });
});
