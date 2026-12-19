import { requireAdmin } from "@/features/auth/guards";
import { getSettings } from "@/features/settings/queries";
import { editorOptions } from "@/features/cms/queries";
import { SettingsForm } from "@/components/forms/settings-form";
export default async function SettingsPage() {
  await requireAdmin("settings");
  const [settings, options] = await Promise.all([getSettings(), editorOptions()]);
  return (
    <>
      <div className="admin-title">
        <div>
          <h1>Website settings</h1>
          <p>Your identity, your words, your website. All in one place.</p>
        </div>
      </div>
      <SettingsForm settings={settings} media={options.media} />
    </>
  );
}
