import { env } from "../core/env";
import { logger } from "../core/logger";
import { sendResetPasswordEmail, sendVerifyEmail, sendWelcomeEmail } from "../email";

export const authHooks = {
  user: {
    create: {
      after: async (user: { email: string; name: string }): Promise<void> => {
        void sendWelcomeEmail(user.email, user.name).catch((err: unknown) => {
          logger.error({ err, email: user.email }, "Failed to send welcome email asynchronously");
        });
      },
    },
  },
};

export function buildVerificationUrl(token: string): string {
  const base = env.APP_URL.replace(/\/+$/, "");
  return `${base}/api/auth/verify-email?token=${encodeURIComponent(token)}`;
}

export function buildResetUrl(token: string): string {
  const base = env.APP_URL.replace(/\/+$/, "");
  return `${base}/reset-password?token=${encodeURIComponent(token)}`;
}

export async function sendVerification(to: string, token: string): Promise<void> {
  await sendVerifyEmail(to, buildVerificationUrl(token));
}

export async function sendReset(to: string, token: string): Promise<void> {
  await sendResetPasswordEmail(to, buildResetUrl(token));
}
