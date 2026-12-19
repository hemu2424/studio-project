import { db } from "@/lib/prisma";
import { smtpProvider } from "./smtp";
import type { EmailProvider } from "./types";
export { emailTemplate, escapeHtml } from "./templates";
export type { EmailProvider } from "./types";

export async function deliverEmail(id: string, provider: EmailProvider = smtpProvider) {
  try {
    return await db.$transaction(
      async (tx) => {
        // Hold the row while sending so concurrent retry workers cannot send the same email.
        const locked = await tx.$queryRaw<
          { id: string }[]
        >`SELECT id FROM "EmailDelivery" WHERE id = ${id} FOR UPDATE SKIP LOCKED`;
        if (!locked.length) return false;
        const row = await tx.emailDelivery.findUniqueOrThrow({ where: { id } });
        if (row.sentAt) return true;
        if (row.key.startsWith("reset-") && Date.now() - row.createdAt.getTime() >= 3600000) {
          await tx.emailDelivery.update({
            where: { id },
            data: {
              attempts: 5,
              lastError: "Password link expired. Request a new link from the sign-in page.",
            },
          });
          return false;
        }
        if (row.attempts >= 5) return false;
        try {
          await provider.send({
            to: row.recipient,
            subject: row.subject,
            html: row.html,
            key: row.key,
          });
          await tx.emailDelivery.update({
            where: { id },
            data: { sentAt: new Date(), attempts: { increment: 1 }, lastError: null },
          });
          return true;
        } catch {
          await tx.emailDelivery.update({
            where: { id },
            data: {
              attempts: { increment: 1 },
              lastError: "SMTP delivery failed. Check Gmail app password and SMTP configuration.",
            },
          });
          console.error("Transactional SMTP email delivery failed", { deliveryId: id });
          return false;
        }
      },
      { maxWait: 10000, timeout: 60000 },
    );
  } catch {
    console.error("Email delivery could not be completed", { deliveryId: id });
    return false;
  }
}
export async function sendEmail(key: string, to: string, subject: string, html: string) {
  const row = await db.emailDelivery.upsert({
    where: { key },
    create: { key, recipient: to, subject, html },
    update: {},
  });
  return deliverEmail(row.id);
}
