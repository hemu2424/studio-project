"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/features/auth/guards";
import { db } from "@/lib/prisma";
import { assertOrigin } from "@/lib/security/origin";
import { mutationError, type MutationResult } from "@/features/cms/actions";
import { settingsSchema } from "./schema";
import { lines } from "@/lib/utils";

export async function saveSettings(input: unknown): Promise<MutationResult> {
  const user = await requireAdmin("settings");
  try {
    await assertOrigin();
    const data = settingsSchema.parse(input);
    if (data.legalReviewed && (!data.privacyContent.trim() || !data.termsContent.trim()))
      throw new Error("Both legal pages need content before approval.");
    for (const url of lines(data.studioGallery)) {
      const u = new URL(url);
      if (u.hostname !== "res.cloudinary.com" || u.protocol !== "https:")
        throw new Error("Studio gallery URLs must be HTTPS Cloudinary URLs.");
    }
    for (const line of lines(data.otherLinks)) {
      const [label, url] = line.split("|").map((v) => v.trim());
      if (!label || !url || new URL(url).protocol !== "https:")
        throw new Error("Use Label | https://url for additional social links.");
    }
    await db.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(72834012)`;
      const mediaUrls = [
        data.logoUrl,
        data.faviconUrl,
        data.heroImageUrl,
        data.homeIntroImageUrl,
        data.aboutImageUrl,
        data.studioImageUrl,
        data.defaultOgImage,
        ...lines(data.studioGallery),
      ].filter(Boolean);
      const unique = [...new Set(mediaUrls)];
      if (
        unique.length &&
        (await tx.mediaAsset.count({ where: { url: { in: unique }, type: "IMAGE" } })) !==
          unique.length
      )
        throw new Error("Select existing library images for branding and page photographs.");
      await tx.siteSettings.upsert({
        where: { id: "default" },
        create: { id: "default", data },
        update: { data },
      });
      await tx.activityLog.create({
        data: { actorId: user.id, action: "Updated", entity: "settings" },
      });
    });
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return mutationError(error);
  }
}
