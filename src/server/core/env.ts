import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  server: {
    DEPLOY_TARGET: z.enum(["node", "vercel", "cloudflare"]).default("node"),
    APP_URL: z.url(),
    CORS_ORIGINS: z.string().min(1),
    DATABASE_URL: z.url(),
    BETTER_AUTH_SECRET: z.string().min(32),
    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),
    GITHUB_CLIENT_ID: z.string().optional(),
    GITHUB_CLIENT_SECRET: z.string().optional(),
    R2_ACCOUNT_ID: z.string().optional(),
    R2_ACCESS_KEY_ID: z.string().optional(),
    R2_SECRET_ACCESS_KEY: z.string().optional(),
    R2_BUCKET: z.string().optional(),
    R2_PUBLIC_URL: z.string().optional(),
    UPLOAD_MAX_BYTES: z.coerce.number().int().positive().default(10485760),
    UPLOAD_ALLOWED_MIME: z
      .string()
      .default("image/png,image/jpeg,image/webp,image/gif,application/pdf"),
    RESEND_API_KEY: z.string().optional(),
    EMAIL_FROM: z.string().default("noreply@example.com"),
    UPSTASH_REDIS_REST_URL: z.string().optional(),
    UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
    RATE_LIMIT_ANON: z.coerce.number().int().positive().default(60),
    RATE_LIMIT_AUTH: z.coerce.number().int().positive().default(300),
    RATE_LIMIT_SENSITIVE: z.coerce.number().int().positive().default(10),
    LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
    SENTRY_DSN: z.string().optional(),
    BILLING_PROVIDER: z.enum(["none", "stripe", "midtrans", "xendit"]).default("none"),
    STRIPE_SECRET_KEY: z.string().optional(),
    STRIPE_WEBHOOK_SECRET: z.string().optional(),
    STRIPE_PRICE_ID_PRO: z.string().optional(),
    MIDTRANS_SERVER_KEY: z.string().optional(),
    MIDTRANS_CLIENT_KEY: z.string().optional(),
    MIDTRANS_IS_PRODUCTION: z.enum(["true", "false"]).default("false"),
    XENDIT_SECRET_KEY: z.string().optional(),
    XENDIT_WEBHOOK_TOKEN: z.string().optional(),
  },
  clientPrefix: "PUBLIC_",
  client: {
    PUBLIC_APP_NAME: z.string().default("Mejuah"),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});

export const corsOrigins = env.CORS_ORIGINS.split(",").map((s) => s.trim());
export const allowedMime = env.UPLOAD_ALLOWED_MIME.split(",").map((s) => s.trim());
export type ServerEnv = typeof env;
