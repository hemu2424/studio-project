import { requireAdmin } from "@/features/auth/guards";
import { getSettings } from "@/features/settings/queries";
import { editorOptions } from "@/features/cms/queries";
import { db } from "@/lib/prisma";
import { SettingsForm } from "@/components/forms/settings-form";
import { SeoForm } from "@/components/forms/seo-form";
export default async function SeoPage() {
  await requireAdmin("seo");
  const [settings, options, rows] = await Promise.all([
    getSettings(),
    editorOptions(),
    db.seoMetadata.findMany(),
  ]);
  return (
    <>
      <div className="admin-title">
        <div>
          <h1>Search & discovery</h1>
          <p>Make every story easy to find and beautiful to share.</p>
        </div>
      </div>
      <SettingsForm settings={settings} media={options.media} seo />
      <div style={{ height: 35 }} />
      <SeoForm
        rows={rows.map(({ path, title, description, imageUrl, noIndex, inSitemap }) => ({
          path,
          title,
          description,
          imageUrl,
          noIndex,
          inSitemap,
        }))}
      />
    </>
  );
}
