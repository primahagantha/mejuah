import { env } from "../core/env";
import { sendResetPasswordEmail, sendVerifyEmail, sendWelcomeEmail } from "../email";

export const authHooks = {
  user: {
    create: {
      after: async (user: { email: string; name: string }): Promise<void> => {
        await sendWelcomeEmail(user.email, user.name);
      },
    },
  },
};

export function buildVerificationUrl(token: string): string {
  return `${env.APP_URL}/api/auth/verify-email?token=${token}`;
}

export function buildResetUrl(token: string): string {
  return `${env.APP_URL}/reset-password?token=${token}`;
}

export async function sendVerification(to: string, token: string): Promise<void> {
  await sendVerifyEmail(to, buildVerificationUrl(token));
}

export async function sendReset(to: string, token: string): Promise<void> {
  await sendResetPasswordEmail(to, buildResetUrl(token));
}
