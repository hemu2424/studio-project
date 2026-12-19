"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/features/auth/guards";
import { assertOrigin } from "@/lib/security/origin";
import { mutationError, type MutationResult } from "@/features/cms/actions";
import { db } from "@/lib/prisma";

export async function saveSeo(input: unknown): Promise<MutationResult> {
  const user = await requireAdmin("seo");
  try {
    await assertOrigin();
    const data = z
      .object({
        path: z
          .string()
          .regex(
            /^\/(?:about|services|portfolio|studio|testimonials|contact|privacy-policy|terms)?$/,
          ),
        title: z.string().max(70),
        description: z.string().max(170),
        imageUrl: z.union([
          z.literal(""),
          z.url().refine((v) => new URL(v).hostname === "res.cloudinary.com"),
        ]),
        noIndex: z.boolean(),
        inSitemap: z.boolean(),
      })
      .parse(input);
    await db.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(72834012)`;
      if (
        data.imageUrl &&
        !(await tx.mediaAsset.findFirst({
          where: { url: data.imageUrl, type: "IMAGE" },
          select: { id: true },
        }))
      )
        throw new Error("Select an existing library image for Open Graph metadata.");
      await tx.seoMetadata.upsert({ where: { path: data.path }, create: data, update: data });
      await tx.activityLog.create({
        data: { actorId: user.id, action: "Updated", entity: "seo", entityId: data.path },
      });
    });
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return mutationError(error);
  }
}
