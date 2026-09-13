import { describe, expect, it, vi } from "vitest";
import { createApp } from "../../../src/server";
import { auth } from "../../../src/server/auth";

describe("GET /api/me", () => {
  it("401 when unauthenticated", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue(null as never);
    const res = await createApp().request("/api/me");
    expect(res.status).toBe(401);
  });
});
