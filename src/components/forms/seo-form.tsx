"use client";
import { useState, useTransition } from "react";
import { saveSeo } from "@/features/seo/actions";
import { useToast } from "@/components/ui/feedback";
type Row = {
  path: string;
  title: string;
  description: string;
  imageUrl: string;
  noIndex: boolean;
  inSitemap: boolean;
};
const paths = [
  "/",
  "/about",
  "/services",
  "/portfolio",
  "/studio",
  "/testimonials",
  "/contact",
  "/privacy-policy",
  "/terms",
];
export function SeoForm({ rows }: { rows: Row[] }) {
  const [path, setPath] = useState("/"),
    [values, setValues] = useState<Record<string, Row>>(
      Object.fromEntries(
        paths.map((p) => [
          p,
          rows.find((r) => r.path === p) || {
            path: p,
            title: "",
            description: "",
            imageUrl: "",
            noIndex: false,
            inSitemap: true,
          },
        ]),
      ),
    );
  const [pending, start] = useTransition(),
    toast = useToast(),
    value = values[path];
  function set(field: string, data: unknown) {
    setValues({ ...values, [path]: { ...value, [field]: data } });
  }
  return (
    <form
      className="panel admin-form"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const result = await saveSeo(value);
          toast(result.ok ? "Page SEO saved." : result.error, !result.ok);
        });
      }}
    >
      <h2>Page metadata</h2>
      <p className="muted">
        Leave a field empty to use the website defaults. Project and service SEO is edited with each
        item.
      </p>
      <div className="form-grid">
        <div className="field form-full">
          <label htmlFor="seo-path">Page</label>
          <select id="seo-path" value={path} onChange={(e) => setPath(e.target.value)}>
            {paths.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>
        <div className="field form-full">
          <label htmlFor="seo-title">SEO title</label>
          <input
            id="seo-title"
            maxLength={70}
            value={value.title}
            onChange={(e) => set("title", e.target.value)}
          />
        </div>
        <div className="field form-full">
          <label htmlFor="seo-description">Description</label>
          <textarea
            id="seo-description"
            maxLength={170}
            value={value.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </div>
        <div className="field form-full">
          <label htmlFor="seo-image">Open Graph image URL</label>
          <input
            id="seo-image"
            type="url"
            value={value.imageUrl}
            onChange={(e) => set("imageUrl", e.target.value)}
          />
          <small>Use a Cloudinary image URL from your media library.</small>
        </div>
        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={value.noIndex}
            onChange={(e) => set("noIndex", e.target.checked)}
          />
          Hide page from search engines
        </label>
        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={value.inSitemap}
            onChange={(e) => set("inSitemap", e.target.checked)}
          />
          Include in sitemap
        </label>
        <div className="form-full">
          <button className="btn" disabled={pending}>
            {pending ? "Saving…" : "Save page SEO"}
          </button>
        </div>
      </div>
    </form>
  );
}
