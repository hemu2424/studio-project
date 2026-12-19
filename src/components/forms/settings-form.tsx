"use client";
import { useState, useTransition } from "react";
import { Save } from "lucide-react";
import { settingGroups, type SettingField, type StudioSettings } from "@/features/settings/schema";
import { saveSettings } from "@/features/settings/actions";
import { MediaPicker, type MediaOption } from "./media-picker";
import { useToast } from "@/components/ui/feedback";
export function SettingsForm({
  settings,
  media,
  seo = false,
}: {
  settings: StudioSettings;
  media: MediaOption[];
  seo?: boolean;
}) {
  const [values, setValues] = useState(settings),
    [active, setActive] = useState(0),
    [pending, start] = useTransition(),
    [error, setError] = useState("");
  const toast = useToast();
  const groups = seo
    ? [
        {
          title: "SEO defaults",
          fields: [
            { name: "defaultSeoTitle", label: "Default title" },
            { name: "defaultSeoDescription", label: "Default description", type: "textarea" },
            { name: "defaultOgImage", label: "Default Open Graph image", type: "media" },
            {
              name: "allowIndexing",
              label: "Allow search engines to index this website",
              type: "checkbox",
            },
            { name: "sitemapEnabled", label: "Enable sitemap", type: "checkbox" },
          ] as SettingField[],
        },
      ]
    : settingGroups;
  return (
    <form
      className="admin-form"
      onSubmit={(event) => {
        event.preventDefault();
        start(async () => {
          setError("");
          const result = await saveSettings(values);
          if (!result.ok) {
            setError(result.error);
            toast(result.error, true);
          } else toast("Website settings saved.");
        });
      }}
    >
      <div className="settings-tabs" role="tablist" aria-label="Settings sections">
        {groups.map((g, i) => (
          <button
            key={g.title}
            id={`settings-tab-${i}`}
            type="button"
            role="tab"
            aria-controls={`settings-panel-${i}`}
            aria-selected={active === i}
            tabIndex={active === i ? 0 : -1}
            className={`btn btn-small ${active === i ? "" : "btn-outline"}`}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              if (["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) {
                e.preventDefault();
                const next =
                  e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? groups.length - 1
                      : (i + (e.key === "ArrowRight" ? 1 : -1) + groups.length) % groups.length;
                setActive(next);
                document.getElementById(`settings-tab-${next}`)?.focus();
              }
            }}
          >
            {g.title}
          </button>
        ))}
      </div>
      <div
        className="panel"
        role="tabpanel"
        id={`settings-panel-${active}`}
        aria-labelledby={`settings-tab-${active}`}
      >
        <h2>{groups[active].title}</h2>
        <div className="form-grid">
          {groups[active].fields.map((f) => (
            <div
              key={f.name}
              className={`field ${["textarea", "media"].includes(f.type || "") ? "form-full" : ""}`}
            >
              {f.type === "checkbox" ? (
                <label className="checkbox-field">
                  <input
                    type="checkbox"
                    checked={Boolean(values[f.name])}
                    onChange={(e) => setValues({ ...values, [f.name]: e.target.checked })}
                  />
                  {f.label}
                </label>
              ) : (
                <>
                  <label htmlFor={f.name}>{f.label}</label>
                  {f.type === "media" ? (
                    <MediaPicker
                      media={media}
                      selected={media.filter((m) => m.url === values[f.name]).map((m) => m.id)}
                      selectedUrls={values[f.name] ? [String(values[f.name])] : []}
                      onChange={(_ids, assets) =>
                        setValues({
                          ...values,
                          [f.name]: assets[0]?.url || "",
                        })
                      }
                    />
                  ) : f.type === "textarea" ? (
                    <textarea
                      id={f.name}
                      value={String(values[f.name])}
                      onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
                    />
                  ) : f.type === "select" ? (
                    <select
                      id={f.name}
                      value={String(values[f.name])}
                      onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
                    >
                      <option value="editorial">Editorial serif</option>
                      <option value="modern">Modern sans serif</option>
                    </select>
                  ) : (
                    <input
                      id={f.name}
                      type={f.type === "color" ? "color" : "text"}
                      value={String(values[f.name])}
                      onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
                    />
                  )}
                </>
              )}
              {f.help && <small>{f.help}</small>}
            </div>
          ))}
        </div>
      </div>
      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}
      <div className="admin-form-actions">
        <button className="btn" disabled={pending}>
          <Save size={16} />
          {pending ? "Saving…" : "Save settings"}
        </button>
        <span className="muted" style={{ fontSize: ".8rem" }}>
          Changes apply across your website.
        </span>
      </div>
    </form>
  );
}
