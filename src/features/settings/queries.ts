import "server-only";
import { cache } from "react";
import { db } from "@/lib/prisma";
import { defaultSettings, settingsSchema } from "./schema";

export const getSettings = cache(async () => {
  const row = await db.siteSettings.findUnique({ where: { id: "default" } });
  return row ? settingsSchema.parse(row.data) : defaultSettings;
});

export const getSettingsMedia = cache(async () => {
  const settings = await getSettings();
  const urls = [
    settings.heroImageUrl,
    settings.homeIntroImageUrl,
    settings.aboutImageUrl,
    settings.studioImageUrl,
  ].filter(Boolean);
  return urls.length
    ? db.mediaAsset.findMany({
        where: { url: { in: urls }, type: "IMAGE" },
        select: { url: true, alt: true, width: true, height: true },
      })
    : [];
});
