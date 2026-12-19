import { describe, expect, it } from "vitest";
import { createApp } from "../../src/server/index";

describe("middleware hardening", () => {
  const app = createApp();

  it("rejects disallowed CORS origins without echoing an allowed origin", async () => {
    const res = await app.request("/api/health", {
      headers: { origin: "https://evil.example.com" },
    });
    expect(res.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("echoes allowed CORS origin", async () => {
    const res = await app.request("/api/health", {
      headers: { origin: "http://localhost:4321" },
    });
    expect(res.headers.get("access-control-allow-origin")).toBe("http://localhost:4321");
  });

  it("blocks cross-origin mutations with 403", async () => {
    const res = await app.request("/api/items", {
      method: "POST",
      headers: {
        origin: "https://evil.example.com",
        "content-type": "application/json",
      },
      body: JSON.stringify({ title: "x" }),
    });
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.error.code).toBe("FORBIDDEN");
    expect(body.error.requestId).toBeTruthy();
  });

  it("applies security headers and sanitizes invalid x-request-id", async () => {
    const res = await app.request("/api/health", {
      headers: { "x-request-id": "bad id with spaces & <script>" },
    });
    expect(res.headers.get("x-frame-options")).toBe("DENY");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("x-request-id")).not.toContain("<script>");
  });
});
