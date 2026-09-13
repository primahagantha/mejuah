import { describe, expect, it } from "vitest";
import { createStorageProvider } from "../../src/server/platform/storage";

describe("storage provider", () => {
  it("rejects disallowed mime types", async () => {
    const provider = createStorageProvider({ mode: "memory", allowedMime: ["image/png"] });
    await expect(provider.presignPut("k", "application/x-msdownload", 10)).rejects.toThrow();
  });

  it("rejects oversized uploads", async () => {
    const provider = createStorageProvider({
      mode: "memory",
      allowedMime: ["image/png"],
      maxBytes: 5,
    });
    await expect(provider.presignPut("k", "image/png", 6)).rejects.toThrow();
  });

  it("returns a url for valid requests", async () => {
    const provider = createStorageProvider({
      mode: "memory",
      allowedMime: ["image/png"],
      maxBytes: 100,
    });
    await expect(provider.presignPut("k", "image/png", 10)).resolves.toContain("memory://");
  });

  it("reports exists true after presign in memory mode", async () => {
    const provider = createStorageProvider({
      mode: "memory",
      allowedMime: ["image/png"],
      maxBytes: 100,
    });
    await provider.presignPut("exists-key", "image/png", 10);
    await expect(provider.exists("exists-key")).resolves.toBe(true);
  });

  it("reports exists false for unknown keys in memory mode", async () => {
    const provider = createStorageProvider({
      mode: "memory",
      allowedMime: ["image/png"],
      maxBytes: 100,
    });
    await expect(provider.exists("missing-key")).resolves.toBe(false);
  });
});
