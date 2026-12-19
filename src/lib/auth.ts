import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { db } from "@/lib/prisma";
import { serverEnv } from "@/lib/env";
import { emailTemplate, sendEmail } from "@/lib/email";

let instance: ReturnType<typeof createAuth> | undefined;
function createAuth() {
  const env = serverEnv();
  return betterAuth({
    database: prismaAdapter(db, { provider: "postgresql" }),
    baseURL: env.APP_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [new URL(env.APP_URL).origin],
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      revokeSessionsOnPasswordReset: true,
      async sendResetPassword({ user, url, token }) {
        const invitation = !user.emailVerified;
        const ok = await sendEmail(
          `reset-${token}`,
          user.email,
          invitation ? "You’re invited to your studio workspace" : "Set your studio admin password",
          emailTemplate(
            invitation ? "A place on the team." : "Your secure password link",
            invitation
              ? "You have been invited to manage the studio website. Set your own password using the secure link below. This invitation link expires in one hour."
              : "Use this link to set your password. If you did not request it, you can ignore this message. This link expires in one hour.",
            { label: invitation ? "Accept invitation" : "Set password", url },
          ),
        );
        if (!ok) throw new Error("Password email could not be delivered");
      },
      onPasswordReset: async ({ user }) => {
        await db.user.update({ where: { id: user.id }, data: { emailVerified: true } });
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: false },
    },
    advanced: {
      useSecureCookies: process.env.NODE_ENV === "production",
      database: { generateId: "uuid" },
      ipAddress: { ipAddressHeaders: process.env.VERCEL ? ["x-vercel-forwarded-for"] : [] },
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      modelName: "AuthRateLimit",
      window: 60,
      max: 30,
      customRules: {
        "/sign-in/email": { window: 300, max: 5 },
        "/request-password-reset": { window: 300, max: 3 },
      },
    },
    user: {
      additionalFields: {
        role: { type: "string", defaultValue: "EDITOR", input: false },
        active: { type: "boolean", defaultValue: true, input: false },
      },
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session) => {
            const user = await db.user.findUnique({
              where: { id: session.userId },
              select: { active: true },
            });
            if (!user?.active) return false;
            return { data: session };
          },
        },
      },
    },
  });
}
export function getAuth() {
  return (instance ??= createAuth());
}
