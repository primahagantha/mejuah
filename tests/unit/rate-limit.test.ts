import { describe, expect, it } from "vitest";
import { createApp } from "../../src/server";
import { deriveKey } from "../../src/server/middleware/rate-limit";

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

  it("bypasses rate limiting for health check", async () => {
    const res = await createApp().request("/api/health");
    expect(res.status).toBe(200);
    expect(res.headers.get("x-ratelimit-remaining")).toBeNull();
  });

  it("derives user key when userId is present", () => {
    const fakeContext = { req: { path: "/api/items", header: () => undefined } };
    expect(deriveKey(fakeContext as never, "usr_123")).toBe("user:usr_123:/api/items");
  });

  it("derives ip key when anonymous", () => {
    const fakeContext = { req: { path: "/api/items", header: () => "203.0.113.1" } };
    expect(deriveKey(fakeContext as never)).toBe("ip:203.0.113.1:/api/items");
  });
});
