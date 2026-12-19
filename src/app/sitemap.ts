import type { MetadataRoute } from "next";
import { db } from "@/lib/prisma";
import { appUrl } from "@/lib/env";
import { getSettings } from "@/features/settings/queries";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const s = await getSettings();
  if (!s.sitemapEnabled || !s.allowIndexing) return [];
  const [projects, services, pages] = await Promise.all([
    db.portfolioProject.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    }),
    db.service.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    }),
    db.seoMetadata.findMany(),
  ]);
  const paths = [
    "/",
    "/about",
    "/contact",
    ...(s.showPortfolio ? ["/portfolio"] : []),
    ...(s.showServices ? ["/services"] : []),
    ...(s.showStudio ? ["/studio"] : []),
    ...(s.showTestimonials ? ["/testimonials"] : []),
    ...(s.legalReviewed ? ["/privacy-policy", "/terms"] : []),
  ];
  return [
    ...paths
      .filter((path) => !pages.some((p) => p.path === path && (p.noIndex || !p.inSitemap)))
      .map((path) => ({
        url: `${appUrl()}${path}`,
        ...(pages.find((p) => p.path === path)?.updatedAt
          ? { lastModified: pages.find((p) => p.path === path)!.updatedAt }
          : {}),
      })),
    ...projects.map((p) => ({ url: `${appUrl()}/portfolio/${p.slug}`, lastModified: p.updatedAt })),
    ...services.map((p) => ({ url: `${appUrl()}/services/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
