import { describe, expect, test } from "bun:test";
import { ViewSchema } from "./view.js";

describe("view model", () => {
  test("view from docs keeps opaque visitors", () => {
    const view = ViewSchema.parse({
      id: 123,
      project_id: 12345,
      uuid: "123e4567-e89b-12d3-a456-426655440000",
      ym_client_id: "12345678901234567890",
      ga_client_id: "123456789.1234567890",
      visitor: { fingerprint: "abc" },
      real_visitor: null,
      source: "SourceName",
      campaign: "CampaignName",
      keyword: "KeywordName",
      seo_system: "SeoSystem",
      page: "https://example.com/",
      referer: "https://example.com/",
    });
    expect(view.project_id).toBe(12345);
    expect(view.visitor).toEqual({ fingerprint: "abc" });
    expect(view.real_visitor).toBeNull();
  });
});
