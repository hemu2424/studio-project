import { z } from "zod";

const smtpSchema = z
  .object({
    host: z.string().trim().min(1).max(253),
    port: z.coerce.number().pipe(z.union([z.literal(465), z.literal(587)])),
    secure: z.enum(["true", "false"]).transform((value) => value === "true"),
    user: z.email(),
    password: z.string().min(1),
    from: z.email(),
  })
  .refine(
    (config) => config.secure === (config.port === 465),
    "Use implicit TLS on port 465 or STARTTLS on port 587.",
  )
  .refine(
    (config) =>
      config.host.toLowerCase() !== "smtp.gmail.com" ||
      config.from.toLowerCase() === config.user.toLowerCase(),
    "Use your authenticated Gmail address as the sender.",
  );

function parseSmtpConfig() {
  const port = process.env.SMTP_PORT?.trim() || "465";
  const host = process.env.SMTP_HOST?.trim().toLowerCase() || "smtp.gmail.com";
  return smtpSchema.safeParse({
    host,
    port,
    secure: process.env.SMTP_SECURE || (port === "465" ? "true" : "false"),
    user: process.env.SMTP_USER?.trim(),
    password:
      host.toLowerCase() === "smtp.gmail.com"
        ? process.env.SMTP_PASSWORD?.replace(/\s/g, "")
        : process.env.SMTP_PASSWORD,
    from: process.env.EMAIL_FROM?.trim() || process.env.SMTP_USER?.trim(),
  });
}

export function isEmailConfigured() {
  return parseSmtpConfig().success;
}

export function getSmtpConfig() {
  const result = parseSmtpConfig();
  if (!result.success)
    throw new Error(
      "Email SMTP configuration is incomplete or invalid. Set SMTP_USER and SMTP_PASSWORD, and use matching SMTP_PORT/SMTP_SECURE settings.",
    );
  return result.data;
}
