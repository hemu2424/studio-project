"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Save, Trash2 } from "lucide-react";
import { modules, type ModuleName } from "@/features/cms/config";
import { saveContent, deleteContent } from "@/features/cms/actions";
import { slugify } from "@/lib/utils";
import { MediaPicker, type MediaOption } from "./media-picker";
import { ConfirmDialog, useToast } from "@/components/ui/feedback";

type Options = {
  media: MediaOption[];
  categories: { id: string; name: string }[];
  services: { id: string; name: string }[];
  projects: { id: string; name: string }[];
};
export function ContentForm({
  module,
  id = null,
  initial,
  options,
}: {
  module: ModuleName;
  id?: string | null;
  initial: Record<string, unknown>;
  options: Options;
}) {
  const config = modules[module],
    router = useRouter(),
    toast = useToast();
  const defaults: Record<string, unknown> = {};
  config.fields.forEach((f) => {
    defaults[f.name] =
      f.type === "checkbox"
        ? false
        : ["gallery", "categories"].includes(f.type || "")
          ? []
          : f.type === "number"
            ? 0
            : f.name === "status"
              ? "DRAFT"
              : "";
  });
  const [values, setValues] = useState({ ...defaults, ...initial });
  const [pending, startTransition] = useTransition(),
    [confirm, setConfirm] = useState(false),
    [error, setError] = useState("");
  const set = (key: string, value: unknown) =>
    setValues((previous) => ({ ...previous, [key]: value }));
  async function save() {
    setError("");
    const result = await saveContent(module, id, values);
    if (!result.ok) {
      setError(result.error);
      toast(result.error, true);
      return;
    }
    toast(`${config.singular} saved.`);
    router.push(`/admin/${module}`);
    router.refresh();
  }
  async function remove() {
    const result = await deleteContent(module, id!);
    if (!result.ok) {
      setError(result.error);
      setConfirm(false);
      toast(result.error, true);
      return;
    }
    toast(`${config.singular} deleted.`);
    router.push(`/admin/${module}`);
    router.refresh();
  }
  return (
    <form
      className="admin-form"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(save);
      }}
    >
      <div className="panel">
        <div className="form-grid">
          {config.fields.map((f) => {
            const value = values[f.name];
            const wide = ["textarea", "media", "gallery", "categories"].includes(f.type || "");
            return (
              <div key={f.name} className={`field ${wide ? "form-full" : ""}`}>
                {f.type === "checkbox" ? (
                  <label className="checkbox-field">
                    <input
                      type="checkbox"
                      checked={Boolean(value)}
                      onChange={(e) => set(f.name, e.target.checked)}
                    />
                    {f.label}
                  </label>
                ) : (
                  <>
                    <label htmlFor={f.name}>
                      {f.label}
                      {f.required && " *"}
                    </label>
                    {f.type === "textarea" ? (
                      <textarea
                        id={f.name}
                        value={String(value ?? "")}
                        required={f.required}
                        onChange={(e) => set(f.name, e.target.value)}
                      />
                    ) : ["media", "gallery"].includes(f.type || "") ? (
                      <MediaPicker
                        media={options.media}
                        selected={
                          f.type === "gallery" ? (value as string[]) : value ? [String(value)] : []
                        }
                        multiple={f.type === "gallery"}
                        onChange={(ids) => set(f.name, f.type === "gallery" ? ids : ids[0] || "")}
                      />
                    ) : f.type === "categories" ? (
                      <div className="category-list">
                        {options.categories.map((c) => (
                          <label className="checkbox-field" key={c.id}>
                            <input
                              type="checkbox"
                              checked={(value as string[]).includes(c.id)}
                              onChange={(e) =>
                                set(
                                  f.name,
                                  e.target.checked
                                    ? [...(value as string[]), c.id]
                                    : (value as string[]).filter((v) => v !== c.id),
                                )
                              }
                            />
                            {c.name}
                          </label>
                        ))}
                        {!options.categories.length && <small>Create categories first.</small>}
                      </div>
                    ) : ["select", "service", "project"].includes(f.type || "") ? (
                      <select
                        id={f.name}
                        value={String(value ?? "")}
                        onChange={(e) => set(f.name, e.target.value)}
                      >
                        {f.type === "select" ? (
                          <>
                            <option value="DRAFT">Draft</option>
                            <option value="PUBLISHED">Published</option>
                          </>
                        ) : (
                          <>
                            <option value="">None</option>
                            {(f.type === "service" ? options.services : options.projects).map(
                              (r) => (
                                <option key={r.id} value={r.id}>
                                  {r.name}
                                </option>
                              ),
                            )}
                          </>
                        )}
                      </select>
                    ) : (
                      <input
                        id={f.name}
                        type={f.type === "date" ? "date" : f.type === "number" ? "number" : "text"}
                        min={f.type === "number" ? 0 : undefined}
                        value={String(value ?? "")}
                        required={f.required}
                        onChange={(e) => {
                          const text = e.target.value;
                          setValues((v) => ({
                            ...v,
                            [f.name]: text,
                            ...(!id &&
                            ["title", "name"].includes(f.name) &&
                            (!v.slug || v.slug === slugify(String(v[f.name] || "")))
                              ? { slug: slugify(text) }
                              : {}),
                          }));
                        }}
                      />
                    )}
                  </>
                )}
                {f.help && <small>{f.help}</small>}
              </div>
            );
          })}
        </div>
      </div>
      {error && (
        <div role="alert" className="notice notice-error">
          {error}
        </div>
      )}
      <div className="admin-form-actions">
        <button className="btn" disabled={pending}>
          <Save size={16} />
          {pending ? "Saving…" : `Save ${config.singular.toLowerCase()}`}
        </button>
        <Link className="btn btn-outline" href={`/admin/${module}`}>
          Cancel
        </Link>
        {id && (
          <button
            type="button"
            className="btn btn-danger"
            style={{ marginLeft: "auto" }}
            onClick={() => setConfirm(true)}
            disabled={pending}
          >
            <Trash2 size={15} />
            Delete
          </button>
        )}
      </div>
      {confirm && (
        <ConfirmDialog
          title={`Delete this ${config.singular.toLowerCase()}?`}
          description="This permanently removes the content. Shared photographs remain in your media library."
          pending={pending}
          onClose={() => setConfirm(false)}
          onConfirm={() => startTransition(remove)}
        />
      )}
    </form>
  );
}
