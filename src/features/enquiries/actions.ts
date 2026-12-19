"use server";
import { z } from "zod";
import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/features/auth/guards";
import { mutationError, type MutationResult } from "@/features/cms/actions";
import { getSettings } from "@/features/settings/queries";
import { enquirySchema } from "./schema";
import { clientAddress, rateLimit } from "@/lib/security/rate-limit";
import { assertOrigin } from "@/lib/security/origin";
import { deliverEmail, emailTemplate } from "@/lib/email";
import { appUrl } from "@/lib/env";

export async function submitEnquiry(input: unknown): Promise<MutationResult> {
  try {
    await assertOrigin();
    const data = enquirySchema.parse(input);
    const duplicate = await db.enquiry.findUnique({
      where: { submissionId: data.submissionId },
      select: { id: true },
    });
    if (duplicate) return { ok: true };
    await rateLimit("enquiry", await clientAddress(), 5, 3600);
    if (data.website) return { ok: true };
    const settings = await getSettings();
    if (!settings.legalReviewed)
      return {
        ok: false,
        error:
          "The studio is preparing its enquiry form. Please use the contact details on this page.",
      };
    if (process.env.NODE_ENV === "production" && !process.env.TURNSTILE_SECRET_KEY)
      return {
        ok: false,
        error: "Enquiries are temporarily unavailable. Please contact the studio directly.",
      };
    if (process.env.TURNSTILE_SECRET_KEY) {
      const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: process.env.TURNSTILE_SECRET_KEY,
          response: data.turnstileToken,
        }),
        signal: AbortSignal.timeout(10000),
      });
      const check: unknown = await response.json();
      const verified = z
        .object({
          success: z.boolean(),
          hostname: z.string().optional(),
          action: z.string().optional(),
        })
        .parse(check);
      if (
        !verified.success ||
        verified.hostname !== new URL(appUrl()).hostname ||
        verified.action !== "enquiry"
      )
        return { ok: false, error: "Please complete the security check and try again." };
    }
    if (
      data.serviceId &&
      !(await db.service.findFirst({
        where: { id: data.serviceId, status: "PUBLISHED" },
        select: { id: true },
      }))
    )
      return { ok: false, error: "Please select an available service." };
    const result = await db.$transaction(async (tx) => {
      const existing = await tx.enquiry.findUnique({ where: { submissionId: data.submissionId } });
      if (existing) return { id: existing.id, emails: [] as string[] };
      const row = await tx.enquiry.create({
        data: {
          fullName: data.fullName,
          email: data.email,
          phone: data.phone,
          serviceId: data.serviceId || null,
          eventDate: data.eventDate ? new Date(`${data.eventDate}T00:00:00Z`) : null,
          location: data.location,
          message: data.message,
          submissionId: data.submissionId,
        },
      });
      const emails: string[] = [];
      const notification = process.env.CONTACT_NOTIFICATION_EMAIL || process.env.SMTP_USER;
      if (notification) {
        const email = await tx.emailDelivery.create({
          data: {
            key: `enquiry-${row.id}-studio`,
            recipient: notification,
            subject: `New enquiry · ${settings.studioName}`,
            html: emailTemplate(
              "A new story awaits",
              `${row.fullName}\n${row.email}\n${row.phone}\n\n${row.message}`,
              { label: "View enquiry", url: `${appUrl()}/admin/enquiries/${row.id}` },
            ),
          },
        });
        emails.push(email.id);
      }
      if (settings.enquiryConfirmation) {
        const email = await tx.emailDelivery.create({
          data: {
            key: `enquiry-${row.id}-visitor`,
            recipient: row.email,
            subject: `We received your enquiry · ${settings.studioName}`,
            html: emailTemplate(
              "Thank you for reaching out.",
              `Hello ${row.fullName},\n\nYour enquiry has reached ${settings.studioName}. Our team will be in touch to discuss your plans.\n\nThank you for sharing your story with us.`,
            ),
          },
        });
        emails.push(email.id);
      }
      return { id: row.id, emails };
    });
    after(async () => {
      await Promise.all(result.emails.map((id) => deliverEmail(id)));
    });
    return { ok: true };
  } catch (error) {
    // Concurrent replays can race on the unique submission ID; their committed original is sufficient.
    if (error && typeof error === "object" && "code" in error && error.code === "P2002")
      return { ok: true };
    return mutationError(error);
  }
}

export async function updateEnquiry(
  id: string,
  status: string,
  note: string,
): Promise<MutationResult> {
  const user = await requireAdmin("enquiries");
  try {
    await assertOrigin();
    z.uuid().parse(id);
    const nextStatus = z.enum(["NEW", "CONTACTED", "IN_PROGRESS", "CLOSED"]).parse(status);
    const text = z.string().trim().max(5000).parse(note);
    await db.$transaction(async (tx) => {
      const row = await tx.enquiry.findUniqueOrThrow({ where: { id } });
      await tx.enquiry.update({ where: { id }, data: { status: nextStatus } });
      if (text) await tx.enquiryNote.create({ data: { enquiryId: id, authorId: user.id, text } });
      if (row.status !== nextStatus)
        await tx.enquiryNote.create({
          data: {
            enquiryId: id,
            authorId: user.id,
            text: `Status changed from ${row.status} to ${nextStatus}.`,
          },
        });
      await tx.activityLog.create({
        data: { actorId: user.id, action: "Updated", entity: "enquiries", entityId: id },
      });
    });
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch (error) {
    return mutationError(error);
  }
}
