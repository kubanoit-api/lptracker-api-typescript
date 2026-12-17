import { describe, expect, test } from "bun:test";
import { parseQuery, toQuery } from "./query.js";

describe("toQuery", () => {
  test("nested object and arrays use php brackets", () => {
    const query = toQuery({
      offset: 10,
      limit: 1,
      sort: { updated_at: 3 },
      filter: { created_at_from: 1535529725, labels: [157, 158] },
      is_deal: false,
      skip: null,
      empty: "",
    });
    expect(parseQuery(query)).toEqual([
      ["empty", ""],
      ["filter[created_at_from]", "1535529725"],
      ["filter[labels][]", "157"],
      ["filter[labels][]", "158"],
      ["is_deal", "0"],
      ["limit", "1"],
      ["offset", "10"],
      ["sort[updated_at]", "3"],
    ]);
    expect(toQuery({})).toBe("");
    expect(toQuery(undefined)).toBe("");
  });

  test("encodes like a form and keeps keys sorted", () => {
    expect(toQuery({ phone: "+7 (900) 000-00-00" })).toBe("phone=%2B7+%28900%29+000-00-00");
    expect(toQuery({ filter: { labels: [1] } })).toBe("filter%5Blabels%5D%5B%5D=1");
    expect(toQuery({ project_id: 1, phone: "2" })).toBe("phone=2&project_id=1");
    expect(toQuery({ a: undefined })).toBe("");
  });
});
