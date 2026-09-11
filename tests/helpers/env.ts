import { z } from "zod";

export function createEnv(overrides: Record<string, string | undefined>): {
  server: Record<string, unknown>;
} {
  const base: Record<string, string | undefined> = {
    DATABASE_URL: "postgres://localhost:5432/test",
    BETTER_AUTH_SECRET: "x".repeat(32),
    APP_URL: "http://localhost:4321",
    CORS_ORIGINS: "http://localhost:4321",
    RATE_LIMIT_ANON: "60",
    RATE_LIMIT_AUTH: "300",
    RATE_LIMIT_SENSITIVE: "10",
    ...overrides,
  };
  const schema = z.object({
    DATABASE_URL: z.url(),
    BETTER_AUTH_SECRET: z.string().min(32),
    APP_URL: z.url(),
    CORS_ORIGINS: z.string(),
    RATE_LIMIT_ANON: z.coerce.number().int().positive(),
    RATE_LIMIT_AUTH: z.coerce.number().int().positive(),
    RATE_LIMIT_SENSITIVE: z.coerce.number().int().positive(),
  });
  const parsed = schema.safeParse(base);
  if (!parsed.success) throw new Error("Invalid env");
  return { server: parsed.data };
}
