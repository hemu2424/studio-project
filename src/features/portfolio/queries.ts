import "server-only";
import { cache } from "react";
import { db } from "@/lib/prisma";
export const projectInclude = { cover: true, categories: { include: { category: true } } } as const;
export const getProject = cache((slug: string) =>
  db.portfolioProject.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      ...projectInclude,
      gallery: { include: { media: true }, orderBy: { sortOrder: "asc" } },
      service: { select: { name: true, slug: true, status: true } },
    },
  }),
);
export const getService = cache((slug: string) =>
  db.service.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { cover: true, gallery: { include: { media: true }, orderBy: { sortOrder: "asc" } } },
  }),
);
export const getPublishedServices = cache(() =>
  db.service.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { sortOrder: "asc" },
    include: { cover: true },
    take: 100,
  }),
);
export const getCategories = cache(() =>
  db.portfolioCategory.findMany({
    where: { projects: { some: { project: { status: "PUBLISHED" } } } },
    orderBy: { sortOrder: "asc" },
  }),
);
