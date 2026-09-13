import { Hono } from "hono";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { auth } from "../../../src/server/auth";
import { requireAuth } from "../../../src/server/middleware/auth";

describe("requireAuth", () => {
  beforeEach(() => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue(null);
  });

  it("returns 401 without a session", async () => {
    const app = new Hono();
    app.use("*", requireAuth);
    app.get("/", (c) => c.json({ ok: true }));
    const res = await app.request("/");
    expect(res.status).toBe(401);
  });
});
