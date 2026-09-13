import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../../../src/server";
import { auth } from "../../../src/server/auth";

describe("storage routes", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("requires auth", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue(null);
    const res = await createApp().request("/api/storage/presign", { method: "POST" });
    expect(res.status).toBe(401);
  });

  it("rejects disallowed mime", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue({
      user: { id: "u1", email: "a@b.c" },
    } as never);
    const res = await createApp().request("/api/storage/presign", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ filename: "x.exe", mime: "application/x-msdownload", size: 10 }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: { code: string; requestId?: string } };
    expect(body.error.code).toBe("VALIDATION_ERROR");
    expect(body.error.requestId).toBeDefined();
  });
});
