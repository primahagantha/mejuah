import { describe, expect, it, vi } from "vitest";
import { createApp } from "../../../src/server";
import { auth } from "../../../src/server/auth";

describe("items routes", () => {
  it("rejects unauthenticated list", async () => {
    const res = await createApp().request("/api/items");
    expect(res.status).toBe(401);
  });

  it("validates create payload", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue({
      user: { id: "u1", email: "a@b.c", role: "user" },
    } as never);
    const res = await createApp().request("/api/items", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "" }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: { code: string; requestId?: string } };
    expect(body.error.code).toBe("VALIDATION_ERROR");
    expect(body.error.requestId).toBeDefined();
  });
});
