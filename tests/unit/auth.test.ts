import { afterEach, describe, expect, it, vi } from "vitest";

describe("auth config", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("enables email/password and both oauth providers when creds set", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "google-id");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "google-secret");
    vi.stubEnv("GITHUB_CLIENT_ID", "github-id");
    vi.stubEnv("GITHUB_CLIENT_SECRET", "github-secret");
    const { buildAuthOptions } = await import("../../src/server/auth");
    const opts = buildAuthOptions();
    expect(opts.emailAndPassword?.enabled).toBe(true);
    expect(Object.keys(opts.socialProviders ?? {})).toEqual(
      expect.arrayContaining(["google", "github"]),
    );
  }, 15_000);

  it("omits oauth providers when creds are unset", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "");
    vi.stubEnv("GITHUB_CLIENT_ID", "");
    vi.stubEnv("GITHUB_CLIENT_SECRET", "");
    const { buildAuthOptions } = await import("../../src/server/auth");
    const opts = buildAuthOptions();
    expect(opts.socialProviders ?? {}).toEqual({});
  });

  it("enables two factor", async () => {
    const { buildAuthOptions } = await import("../../src/server/auth");
    expect(buildAuthOptions().plugins?.length).toBeGreaterThan(0);
  });
});
