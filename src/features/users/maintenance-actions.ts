"use server";
import { requireAdmin } from "@/features/auth/guards";
import { assertOrigin } from "@/lib/security/origin";
import { deliverEmail } from "@/lib/email";
import { db } from "@/lib/prisma";
import { cloud } from "@/lib/cloudinary";
import { mutationError, type MutationResult } from "@/features/cms/actions";
import { revalidatePath } from "next/cache";
export async function retryDeliveries(): Promise<MutationResult> {
  const user = await requireAdmin("users");
  try {
    await assertOrigin();
    const pending = await db.emailDelivery.findMany({
      where: { sentAt: null, attempts: { lt: 5 } },
      orderBy: { createdAt: "asc" },
      take: 10,
      select: { id: true },
    });
    const results: boolean[] = [];
    for (const row of pending) results.push(await deliverEmail(row.id));
    await db.activityLog.create({
      data: { actorId: user.id, action: "Retried email deliveries", entity: "email" },
    });
    revalidatePath("/admin", "layout");
    if (results.some((ok) => !ok))
      return {
        ok: false,
        error: "Some deliveries failed. Check Gmail SMTP settings and your app password.",
      };
    return { ok: true };
  } catch (error) {
    return mutationError(error);
  }
}
export async function retryMediaDeletions(): Promise<MutationResult> {
  const user = await requireAdmin("users");
  try {
    await assertOrigin();
    const jobs = await db.mediaDeletion.findMany({ take: 10, orderBy: { createdAt: "asc" } });
    for (const job of jobs) {
      await cloud().uploader.destroy(job.publicId, {
        resource_type: job.type === "VIDEO" ? "video" : "image",
        invalidate: true,
      });
      await db.mediaDeletion.delete({ where: { id: job.id } });
    }
    await db.activityLog.create({
      data: { actorId: user.id, action: "Retried media cleanup", entity: "media" },
    });
    revalidatePath("/admin/users");
    return { ok: true };
  } catch (error) {
    return mutationError(error);
  }
}
