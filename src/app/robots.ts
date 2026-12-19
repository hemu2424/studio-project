import type { MetadataRoute } from "next";
import { getSettings } from "@/features/settings/queries";
import { appUrl } from "@/lib/env";
export const dynamic = "force-dynamic";
export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSettings();
  return {
    rules: settings.allowIndexing
      ? { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }
      : { userAgent: "*", disallow: "/" },
    ...(settings.sitemapEnabled && settings.allowIndexing
      ? { sitemap: `${appUrl()}/sitemap.xml` }
      : {}),
  };
}
