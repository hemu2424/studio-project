"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { requireAdmin } from "@/features/auth/guards";
import { assertOrigin } from "@/lib/security/origin";
import { db } from "@/lib/prisma";
import { cloud } from "@/lib/cloudinary";
import { mutationError, type MutationResult } from "@/features/cms/actions";

export async function registerMedia(
  publicId: string,
  title: string,
  alt: string,
): Promise<MutationResult> {
  const user = await requireAdmin("media");
  try {
    await assertOrigin();
    const intent = await db.uploadIntent.findFirst({
      where: { publicId, userId: user.id, expiresAt: { gt: new Date() } },
    });
    if (!intent) throw new Error("Select a valid upload. Its permission may have expired.");
    const provider = cloud();
    const remote: unknown = await provider.api.resource(publicId, {
      resource_type: intent.type === "IMAGE" ? "image" : "video",
    });
    const asset = z
      .object({
        public_id: z.string(),
        secure_url: z.url(),
        bytes: z.number().int().positive(),
        width: z.number().int().positive(),
        height: z.number().int().positive(),
        format: z.enum(["jpg", "jpeg", "png", "webp", "avif", "mp4", "mov", "webm"]),
        duration: z.number().optional(),
        resource_type: z.enum(["image", "video"]),
      })
      .parse(remote);
    const max = intent.type === "IMAGE" ? 20 * 1024 * 1024 : 100 * 1024 * 1024;
    if (asset.public_id !== publicId)
      throw new Error("Select the asset authorized by this upload.");
    if (
      asset.bytes > max ||
      (asset.duration ?? 0) > 120 ||
      asset.resource_type !== (intent.type === "IMAGE" ? "image" : "video")
    ) {
      await provider.uploader.destroy(publicId, { resource_type: asset.resource_type });
      throw new Error("Select images under 20 MB or videos under 100 MB and 120 seconds.");
    }
    const metadata = z
      .object({ title: z.string().trim().min(1).max(200), alt: z.string().trim().max(300) })
      .parse({ title, alt });
    if (intent.type === "IMAGE" && !metadata.alt)
      throw new Error("Please add descriptive alt text for this image.");
    await db.$transaction(async (tx) => {
      await tx.mediaAsset.create({
        data: {
          publicId,
          url: asset.secure_url,
          type: intent.type,
          format: asset.format,
          bytes: asset.bytes,
          width: asset.width,
          height: asset.height,
          duration: asset.duration,
          ...metadata,
        },
      });
      await tx.uploadIntent.delete({ where: { publicId } });
      await tx.activityLog.create({
        data: { actorId: user.id, action: "Uploaded", entity: "media" },
      });
    });
    revalidatePath("/admin/media");
    return { ok: true };
  } catch (error) {
    return mutationError(error);
  }
}
export async function updateMedia(id: string, title: string, alt: string): Promise<MutationResult> {
  const user = await requireAdmin("media");
  try {
    await assertOrigin();
    z.uuid().parse(id);
    const data = z
      .object({ title: z.string().trim().min(1).max(200), alt: z.string().trim().min(1).max(300) })
      .parse({ title, alt });
    await db.$transaction([
      db.mediaAsset.update({ where: { id }, data }),
      db.activityLog.create({
        data: { actorId: user.id, action: "Updated", entity: "media", entityId: id },
      }),
    ]);
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return mutationError(error);
  }
}
export async function deleteMedia(id: string): Promise<MutationResult> {
  const user = await requireAdmin("media");
  try {
    await assertOrigin();
    z.uuid().parse(id);
    const job = await db.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(72834012)`;
      const media = await tx.mediaAsset.findUniqueOrThrow({ where: { id } });
      const [settings, seo] = await Promise.all([
        tx.siteSettings.findUnique({ where: { id: "default" } }),
        tx.seoMetadata.findMany({ where: { imageUrl: media.url }, take: 1 }),
      ]);
      if (JSON.stringify(settings?.data).includes(media.url) || seo.length)
        throw new Error("Remove this image from website settings or SEO before deleting it.");
      await tx.mediaAsset.delete({ where: { id } });
      const job = await tx.mediaDeletion.create({
        data: { publicId: media.publicId, type: media.type },
      });
      await tx.activityLog.create({
        data: { actorId: user.id, action: "Deleted", entity: "media", entityId: id },
      });
      return job;
    });
    after(async () => {
      try {
        await cloud().uploader.destroy(job.publicId, {
          resource_type: job.type === "VIDEO" ? "video" : "image",
          invalidate: true,
        });
        await db.mediaDeletion.delete({ where: { id: job.id } });
      } catch {
        console.error("Cloudinary deletion queued for retry", { jobId: job.id });
      }
    });
    revalidatePath("/admin/media");
    return { ok: true };
  } catch (error) {
    return mutationError(error);
  }
}
