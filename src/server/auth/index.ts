import { type BetterAuthOptions, betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { twoFactor } from "better-auth/plugins";
import { schema } from "../core/db";
import { corsOrigins, env } from "../core/env";
import { type DrizzleDb, db } from "../platform/db";
import { authHooks, sendReset, sendVerification } from "./hooks";

export function buildAuthOptions(database: DrizzleDb = db()): BetterAuthOptions {
  const googleId = env.GOOGLE_CLIENT_ID?.trim() || undefined;
  const googleSecret = env.GOOGLE_CLIENT_SECRET?.trim() || undefined;
  const githubId = env.GITHUB_CLIENT_ID?.trim() || undefined;
  const githubSecret = env.GITHUB_CLIENT_SECRET?.trim() || undefined;
  const isSecure = env.APP_URL.startsWith("https://");
  return {
    appName: "Mejuah",
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.APP_URL,
    trustedOrigins: corsOrigins,
    database: drizzleAdapter(database, { provider: "pg", schema, usePlural: true }),
    user: {
      additionalFields: {
        role: {
          type: "string",
          defaultValue: "user",
          input: false,
        },
      },
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      requireEmailVerification: true,
      sendResetPassword: async ({ user, token }: { user: { email: string }; token: string }) => {
        await sendReset(user.email, token);
      },
    },
    emailVerification: {
      sendVerificationEmail: async ({
        user,
        token,
      }: {
        user: { email: string };
        token: string;
      }) => {
        await sendVerification(user.email, token);
      },
    },
    socialProviders: {
      ...(googleId && googleSecret
        ? { google: { clientId: googleId, clientSecret: googleSecret } }
        : {}),
      ...(githubId && githubSecret
        ? { github: { clientId: githubId, clientSecret: githubSecret } }
        : {}),
    },
    plugins: [twoFactor({ issuer: "Mejuah" })],
    databaseHooks: authHooks,
    advanced: {
      cookiePrefix: "mejuah",
      useSecureCookies: isSecure,
      database: {
        generateId: "uuid" as const,
      },
    },
  };
}

export const auth = betterAuth(buildAuthOptions());

export type Session = typeof auth.$Infer.Session;
export type AuthUser = Session["user"];
