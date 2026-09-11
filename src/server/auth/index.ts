import { type BetterAuthOptions, betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { twoFactor } from "better-auth/plugins";
import { schema } from "../core/db";
import { env } from "../core/env";
import { type DrizzleDb, db } from "../platform/db";
import { authHooks, sendReset, sendVerification } from "./hooks";

export function buildAuthOptions(database: DrizzleDb = db()): BetterAuthOptions {
  return {
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.APP_URL,
    database: drizzleAdapter(database, { provider: "pg", schema, usePlural: true }),
    emailAndPassword: {
      enabled: true,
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
      google: {
        clientId: env.GOOGLE_CLIENT_ID ?? "",
        clientSecret: env.GOOGLE_CLIENT_SECRET ?? "",
      },
      github: {
        clientId: env.GITHUB_CLIENT_ID ?? "",
        clientSecret: env.GITHUB_CLIENT_SECRET ?? "",
      },
    },
    plugins: [twoFactor()],
    databaseHooks: authHooks,
    advanced: {
      database: {
        generateId: "uuid" as const,
      },
    },
  };
}

export const auth = betterAuth(buildAuthOptions());

export type Session = typeof auth.$Infer.Session;
export type AuthUser = Session["user"];
