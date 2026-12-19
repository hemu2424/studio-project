"use server";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/features/auth/guards";
import { db } from "@/lib/prisma";
import { assertOrigin } from "@/lib/security/origin";
import { lines } from "@/lib/utils";
import { isModule } from "./config";
import {
  categorySchema,
  projectSchema,
  serviceSchema,
  teamSchema,
  testimonialSchema,
} from "./validation";

export type MutationResult = { ok: true; id?: string } | { ok: false; error: string };
export async function saveContent(
  module: string,
  id: string | null,
  input: unknown,
): Promise<MutationResult> {
  if (!isModule(module)) return { ok: false, error: "Unknown content type." };
  const user = await requireAdmin(module);
  try {
    await assertOrigin();
    if (id) z.uuid().parse(id);
    const saved = await db.$transaction(async (tx) => {
      let row: { id: string };
      switch (module) {
        case "portfolio": {
          const { galleryIds, categoryIds, ...data } = projectSchema.parse(input);
          if (data.status === "PUBLISHED" && !data.coverId)
            throw new Error("Select a cover photograph before publishing.");
          await validateImages(tx, [data.coverId, ...galleryIds]);
          const nested = {
            ...data,
            gallery: {
              create: [...new Set(galleryIds)].map((mediaId, sortOrder) => ({
                mediaId,
                sortOrder,
              })),
            },
            categories: { create: [...new Set(categoryIds)].map((categoryId) => ({ categoryId })) },
          };
          if (id) {
            await tx.projectMedia.deleteMany({ where: { projectId: id } });
            await tx.projectCategory.deleteMany({ where: { projectId: id } });
          }
          row = id
            ? await tx.portfolioProject.update({ where: { id }, data: nested })
            : await tx.portfolioProject.create({ data: nested });
          break;
        }
        case "categories": {
          const data = categorySchema.parse(input);
          row = id
            ? await tx.portfolioCategory.update({ where: { id }, data })
            : await tx.portfolioCategory.create({ data });
          break;
        }
        case "services": {
          const { galleryIds, features, process, ...data } = serviceSchema.parse(input);
          if (data.status === "PUBLISHED" && !data.coverId)
            throw new Error("Select a cover photograph before publishing.");
          await validateImages(tx, [data.coverId, ...galleryIds]);
          if (id) await tx.serviceMedia.deleteMany({ where: { serviceId: id } });
          const nested = {
            ...data,
            features: lines(features),
            process: lines(process),
            gallery: {
              create: [...new Set(galleryIds)].map((mediaId, sortOrder) => ({
                mediaId,
                sortOrder,
              })),
            },
          };
          row = id
            ? await tx.service.update({ where: { id }, data: nested })
            : await tx.service.create({ data: nested });
          break;
        }
        case "testimonials": {
          const data = testimonialSchema.parse(input);
          await validateImages(tx, [data.imageId]);
          row = id
            ? await tx.testimonial.update({ where: { id }, data })
            : await tx.testimonial.create({ data });
          break;
        }
        case "team": {
          const data = teamSchema.parse(input);
          await validateImages(tx, [data.imageId]);
          row = id
            ? await tx.teamMember.update({ where: { id }, data })
            : await tx.teamMember.create({ data });
          break;
        }
      }
      await tx.activityLog.create({
        data: {
          actorId: user.id,
          action: id ? "Updated" : "Created",
          entity: module,
          entityId: row.id,
        },
      });
      return row;
    });
    revalidatePath("/", "layout");
    return { ok: true, id: saved.id };
  } catch (error) {
    return mutationError(error);
  }
}

async function validateImages(tx: Prisma.TransactionClient, ids: (string | null)[]) {
  const unique = [...new Set(ids.filter((v): v is string => Boolean(v)))];
  if (!unique.length) return;
  const count = await tx.mediaAsset.count({ where: { id: { in: unique }, type: "IMAGE" } });
  if (count !== unique.length)
    throw new Error("Select existing image assets for photographs and galleries.");
}

export async function deleteContent(module: string, id: string): Promise<MutationResult> {
  if (!isModule(module)) return { ok: false, error: "Unknown content type." };
  const user = await requireAdmin(module);
  try {
    await assertOrigin();
    z.uuid().parse(id);
    await db.$transaction(async (tx) => {
      switch (module) {
        case "portfolio":
          await tx.portfolioProject.delete({ where: { id } });
          break;
        case "services":
          await tx.service.delete({ where: { id } });
          break;
        case "categories": {
          if (await tx.projectCategory.count({ where: { categoryId: id } }))
            throw new Error("Remove this category from its projects before deleting it.");
          await tx.portfolioCategory.delete({ where: { id } });
          break;
        }
        case "testimonials":
          await tx.testimonial.delete({ where: { id } });
          break;
        case "team":
          await tx.teamMember.delete({ where: { id } });
          break;
      }
      await tx.activityLog.create({
        data: { actorId: user.id, action: "Deleted", entity: module, entityId: id },
      });
    });
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return mutationError(error);
  }
}

export async function mutationError(error: unknown): Promise<MutationResult> {
  if (error instanceof z.ZodError)
    return {
      ok: false,
      error: error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(" · "),
    };
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002")
      return { ok: false, error: "That slug or unique value is already in use." };
    if (error.code === "P2003")
      return { ok: false, error: "This item is still referenced. Remove its references first." };
    if (error.code === "P2025")
      return { ok: false, error: "This item no longer exists. Refresh the page." };
  }
  if (
    error instanceof Error &&
    /^(Select|Remove|This request|Too many|The last|You cannot|Email |Use |Both |Studio |Please )/.test(
      error.message,
    )
  )
    return { ok: false, error: error.message };
  console.error("CMS operation failed", { kind: error instanceof Error ? error.name : "Unknown" });
  return { ok: false, error: "We couldn't save your changes. Please try again." };
}
