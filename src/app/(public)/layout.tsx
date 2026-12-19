import type { CSSProperties } from "react";
import { getSettings } from "@/features/settings/queries";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { PageTracker } from "@/components/shared/page-tracker";
export const dynamic = "force-dynamic";
export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const style = {
    "--paper": settings.primaryColor,
    "--ink": settings.secondaryColor,
    "--accent": settings.accentColor,
    ...(settings.typography === "modern"
      ? { "--heading": "var(--font-sans), Arial, Helvetica, sans-serif" }
      : {}),
  } as CSSProperties;
  return (
    <div style={style}>
      <PublicHeader settings={settings} />
      <main id="main-content">{children}</main>
      <PublicFooter settings={settings} />
      {settings.analyticsEnabled && <PageTracker />}
    </div>
  );
}
