import "server-only";
import type { Metadata } from "next";
import { db } from "@/lib/prisma";
import { getSettings } from "@/features/settings/queries";
import { appUrl } from "@/lib/env";
export async function pageMetadata(
  path: string,
  fallback: { title?: string; description?: string; image?: string } = {},
): Promise<Metadata> {
  const [settings, page] = await Promise.all([
    getSettings(),
    db.seoMetadata.findUnique({ where: { path } }),
  ]);
  const title = page?.title || fallback.title || settings.defaultSeoTitle;
  const description = page?.description || fallback.description || settings.defaultSeoDescription;
  const image = page?.imageUrl || fallback.image || settings.defaultOgImage;
  const legalAwaitingReview =
    ["/privacy-policy", "/terms"].includes(path) && !settings.legalReviewed;
  return {
    title: path === "/" ? title : `${title} · ${settings.studioName}`,
    description,
    metadataBase: new URL(appUrl()),
    alternates: { canonical: path },
    robots: {
      index: settings.allowIndexing && !page?.noIndex && !legalAwaitingReview,
      follow: true,
    },
    openGraph: {
      title,
      description,
      url: path,
      siteName: settings.studioName,
      type: "website",
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
    icons: settings.faviconUrl ? { icon: settings.faviconUrl } : undefined,
  };
}
