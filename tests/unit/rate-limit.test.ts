import { describe, expect, it } from "vitest";
import { createApp } from "../../src/server";

describe("security middleware", () => {
  it("sets security headers", async () => {
    const res = await createApp().request("/api/health");
    expect(res.headers.get("x-frame-options")).toBe("DENY");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
  });

  it("rejects cross-origin mutations", async () => {
    const res = await createApp().request("/api/health", {
      method: "POST",
      headers: { origin: "https://evil.example" },
    });
    expect(res.status).toBe(403);
  });
});
