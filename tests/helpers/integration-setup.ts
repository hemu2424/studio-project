import "dotenv/config";
if (!process.env.TEST_DATABASE_URL)
  throw new Error(
    "Integration tests require TEST_DATABASE_URL for a separate disposable database.",
  );
if (process.env.TEST_DATABASE_URL === process.env.DATABASE_URL)
  throw new Error("Integration tests cannot use the application database.");
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
process.env.APP_URL = "http://localhost:3000";
process.env.BETTER_AUTH_SECRET = "integration-only-secret-never-use-for-a-real-deployment-12345";
for (const key of [
  "TURNSTILE_SECRET_KEY",
  "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
  "SMTP_USER",
  "SMTP_PASSWORD",
  "CONTACT_NOTIFICATION_EMAIL",
  "CLOUDINARY_API_SECRET",
  "NEXT_PUBLIC_SENTRY_DSN",
  "VERCEL",
]) {
  delete process.env[key];
}
