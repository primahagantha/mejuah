import { describe, expect, it } from "vitest";
import { createApp } from "../../../src/server";

describe("GET /api/health", () => {
  it("returns ok", async () => {
    const app = createApp();
    const res = await app.request("/api/health");
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("public");
    await expect(res.json()).resolves.toMatchObject({ status: "ok" });
  });

  it("returns normalized 404", async () => {
    const app = createApp();
    const res = await app.request("/api/missing");
    expect(res.status).toBe(404);
    const body = await res.json();
    expect(body.error.code).toBe("NOT_FOUND");
  });
});
