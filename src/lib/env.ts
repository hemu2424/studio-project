import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.url(),
  APP_URL: z.url(),
  BETTER_AUTH_SECRET: z.string().min(32),
});
export function serverEnv() {
  const result = schema.safeParse(process.env);
  if (!result.success)
    throw new Error(
      "Server configuration is incomplete. Configure DATABASE_URL, APP_URL, and BETTER_AUTH_SECRET in .env.",
    );
  return result.data;
}

export function appUrl() {
  if (process.env.NODE_ENV === "production" && !process.env.APP_URL) {
    throw new Error("APP_URL is required for the production application origin.");
  }
  return process.env.APP_URL || "http://localhost:3000";
}
