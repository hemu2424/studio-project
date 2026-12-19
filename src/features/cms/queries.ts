import "server-only";
import { db } from "@/lib/prisma";
import type { PublishStatus } from "@/generated/prisma/client";
import type { ModuleName } from "./config";

export const PAGE_SIZE = 12;
export async function listContent(module: ModuleName, q: string, status: string, page: number) {
  const publication: PublishStatus | undefined =
    status === "PUBLISHED" || status === "DRAFT" ? status : undefined;
  const filter = { contains: q.slice(0, 150), mode: "insensitive" as const };
  const args = {
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    orderBy: [{ sortOrder: "asc" as const }, { createdAt: "desc" as const }],
  };
  switch (module) {
    case "portfolio": {
      const where = { title: filter, status: publication };
      const [rows, total] = await Promise.all([
        db.portfolioProject.findMany({ where, ...args }),
        db.portfolioProject.count({ where }),
      ]);
      return {
        rows: rows.map((r) => ({
          id: r.id,
          name: r.title,
          slug: r.slug,
          status: r.status,
          sortOrder: r.sortOrder,
          createdAt: r.createdAt,
        })),
        total,
      };
    }
    case "categories": {
      const where = { name: filter };
      const [rows, total] = await Promise.all([
        db.portfolioCategory.findMany({ where, ...args }),
        db.portfolioCategory.count({ where }),
      ]);
      return { rows: rows.map((r) => ({ ...r, status: "—" })), total };
    }
    case "services": {
      const where = { name: filter, status: publication };
      const [rows, total] = await Promise.all([
        db.service.findMany({ where, ...args }),
        db.service.count({ where }),
      ]);
      return { rows, total };
    }
    case "testimonials": {
      const where = { name: filter, status: publication };
      const [rows, total] = await Promise.all([
        db.testimonial.findMany({ where, ...args }),
        db.testimonial.count({ where }),
      ]);
      return { rows: rows.map((r) => ({ ...r, slug: "" })), total };
    }
    case "team": {
      const where = { name: filter, status: publication };
      const [rows, total] = await Promise.all([
        db.teamMember.findMany({ where, ...args }),
        db.teamMember.count({ where }),
      ]);
      return { rows: rows.map((r) => ({ ...r, slug: "" })), total };
    }
  }
}
export async function editorOptions() {
  const [media, categories, services, projects] = await Promise.all([
    db.mediaAsset.findMany({
      where: { type: "IMAGE" },
      orderBy: { createdAt: "desc" },
      select: { id: true, url: true, title: true, alt: true, type: true },
      take: 24,
    }),
    db.portfolioCategory.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
      take: 500,
    }),
    db.service.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true }, take: 100 }),
    db.portfolioProject.findMany({
      orderBy: { title: "asc" },
      select: { id: true, title: true },
      take: 500,
    }),
  ]);
  return {
    media,
    categories,
    services,
    projects: projects.map((p) => ({ id: p.id, name: p.title })),
  };
}
export async function getContent(
  module: ModuleName,
  id: string,
): Promise<Record<string, unknown> | null> {
  switch (module) {
    case "portfolio": {
      const r = await db.portfolioProject.findUnique({
        where: { id },
        include: { gallery: { orderBy: { sortOrder: "asc" } }, categories: true },
      });
      return (
        r && {
          ...r,
          projectDate: r.projectDate?.toISOString().slice(0, 10) || "",
          galleryIds: r.gallery.map((g) => g.mediaId),
          categoryIds: r.categories.map((c) => c.categoryId),
        }
      );
    }
    case "categories":
      return db.portfolioCategory.findUnique({ where: { id } });
    case "services": {
      const r = await db.service.findUnique({
        where: { id },
        include: { gallery: { orderBy: { sortOrder: "asc" } } },
      });
      return (
        r && {
          ...r,
          features: r.features.join("\n"),
          process: r.process.join("\n"),
          galleryIds: r.gallery.map((g) => g.mediaId),
        }
      );
    }
    case "testimonials":
      return db.testimonial.findUnique({ where: { id } });
    case "team": {
      const r = await db.teamMember.findUnique({ where: { id } });
      return r && { ...r, socialLinks: typeof r.socialLinks === "string" ? r.socialLinks : "" };
    }
  }
}
