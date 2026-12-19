"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Upload, Save, Trash2, Film } from "lucide-react";
import { z } from "zod";
import { registerMedia, updateMedia, deleteMedia } from "@/features/media/actions";
import { ConfirmDialog, useToast } from "@/components/ui/feedback";
export type MediaRow = {
  id: string;
  url: string;
  type: "IMAGE" | "VIDEO";
  title: string;
  alt: string;
  bytes: number;
  width: number;
  height: number;
  format: string;
};
export function MediaUpload() {
  const router = useRouter(),
    toast = useToast();
  const [file, setFile] = useState<File | null>(null),
    [pending, setPending] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState("");
  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;
    const form = event.currentTarget,
      values = new FormData(form),
      type = file.type.startsWith("video/") ? "VIDEO" : "IMAGE";
    if (
      !(
        type === "VIDEO"
          ? ["video/mp4", "video/quicktime", "video/webm"]
          : ["image/jpeg", "image/png", "image/webp", "image/avif"]
      ).includes(file.type)
    ) {
      setError("Choose a JPEG, PNG, WebP, AVIF, MP4, MOV or WebM file.");
      return;
    }
    if (file.size > (type === "IMAGE" ? 20 : 100) * 1024 * 1024) {
      setError(`Files must be under ${type === "IMAGE" ? 20 : 100} MB.`);
      return;
    }
    setPending(true);
    setError("");
    try {
      setMessage("Preparing secure upload…");
      const response = await fetch("/api/media/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, size: file.size }),
      });
      const signed = (await response.json()) as {
        error?: string;
        timestamp: number;
        public_id: string;
        upload_preset: string;
        overwrite: boolean;
        signature: string;
        apiKey: string;
        cloudName: string;
        resourceType: string;
      };
      if (!response.ok) throw new Error(signed.error || "Could not prepare upload");
      const data = new FormData();
      data.set("file", file);
      data.set("timestamp", String(signed.timestamp));
      data.set("public_id", signed.public_id);
      data.set("upload_preset", signed.upload_preset);
      data.set("overwrite", "false");
      data.set("signature", signed.signature);
      data.set("api_key", signed.apiKey);
      setMessage("Uploading directly to Cloudinary…");
      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${signed.cloudName}/${signed.resourceType}/upload`,
        { method: "POST", body: data },
      );
      if (!uploadResponse.ok) {
        const detail = z
          .object({ error: z.object({ message: z.string().max(1000) }) })
          .safeParse(await uploadResponse.json().catch(() => null));
        throw new Error(
          detail.success
            ? `Upload failed: ${detail.data.error.message}`
            : `Cloudinary could not accept this file (HTTP ${uploadResponse.status}).`,
        );
      }
      setMessage("Verifying file and saving metadata…");
      const result = await registerMedia(
        signed.public_id,
        String(values.get("title")),
        String(values.get("alt")),
      );
      if (!result.ok) throw new Error(result.error);
      toast("Media added to your library.");
      setFile(null);
      form.reset();
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Upload failed. Please try again.");
    } finally {
      setPending(false);
      setMessage("");
    }
  }
  return (
    <details className="panel">
      <summary style={{ cursor: "pointer", fontWeight: 600 }}>Upload new media</summary>
      <form onSubmit={upload} style={{ marginTop: 25 }}>
        <div className="form-grid">
          <div className="field form-full">
            <label htmlFor="upload-file">Photograph or short film</label>
            <input
              id="upload-file"
              type="file"
              required
              accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/quicktime,video/webm"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <small>
              Images: up to 20 MB. Videos: up to 100 MB and 120 seconds. Use YouTube or Vimeo for
              longer films.
            </small>
          </div>
          <div className="field">
            <label htmlFor="upload-title">Title</label>
            <input id="upload-title" name="title" required maxLength={200} />
          </div>
          <div className="field">
            <label htmlFor="upload-alt">Descriptive alt text</label>
            <input id="upload-alt" name="alt" required maxLength={300} />
          </div>
          <div className="form-full">
            <button className="btn" disabled={pending}>
              <Upload size={17} />
              {pending ? "Uploading…" : "Upload media"}
            </button>
            {message && (
              <p role="status" style={{ marginTop: 15 }}>
                {message}
              </p>
            )}
            {error && (
              <p role="alert" className="notice notice-error">
                {error}
              </p>
            )}
          </div>
        </div>
      </form>
    </details>
  );
}
export function MediaCard({ asset }: { asset: MediaRow }) {
  const router = useRouter(),
    toast = useToast();
  const [editing, setEditing] = useState(false),
    [title, setTitle] = useState(asset.title),
    [alt, setAlt] = useState(asset.alt),
    [confirm, setConfirm] = useState(false),
    [pending, start] = useTransition();
  return (
    <article className="media-card">
      <div className="image-frame">
        {asset.type === "IMAGE" ? (
          <Image src={asset.url} alt={asset.alt} fill sizes="(max-width: 600px) 50vw, 25vw" />
        ) : (
          <video
            src={asset.url}
            controls
            preload="metadata"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            aria-label={asset.title}
          />
        )}
      </div>
      <div className="media-card-body">
        <h3>
          {asset.type === "VIDEO" && (
            <Film size={14} style={{ display: "inline", marginRight: 5 }} />
          )}
          {asset.title}
        </h3>
        <p>
          {asset.width} × {asset.height} · {(asset.bytes / 1024 / 1024).toFixed(1)} MB ·{" "}
          {asset.format.toUpperCase()}
        </p>
        {editing && (
          <div className="stack" style={{ marginBottom: 20 }}>
            <div className="field">
              <label htmlFor={`title-${asset.id}`}>Title</label>
              <input
                id={`title-${asset.id}`}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor={`alt-${asset.id}`}>Alt text</label>
              <textarea
                id={`alt-${asset.id}`}
                value={alt}
                onChange={(e) => setAlt(e.target.value)}
              />
            </div>
            <button
              className="btn btn-small"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const r = await updateMedia(asset.id, title, alt);
                  toast(r.ok ? "Media metadata saved." : r.error, !r.ok);
                  if (r.ok) {
                    setEditing(false);
                    router.refresh();
                  }
                })
              }
            >
              <Save size={14} />
              Save
            </button>
            <button
              className="btn btn-small btn-outline"
              style={{ marginLeft: 8 }}
              onClick={() => setEditing(false)}
            >
              Cancel
            </button>
          </div>
        )}
        <div className="row between">
          <button className="btn btn-small btn-outline" onClick={() => setEditing(!editing)}>
            Metadata
          </button>
          <button
            className="icon-button"
            onClick={() => setConfirm(true)}
            aria-label={`Delete ${asset.title}`}
          >
            <Trash2 size={15} />
          </button>
        </div>
        <button
          className="text-link"
          style={{
            background: "transparent",
            borderTop: 0,
            borderLeft: 0,
            borderRight: 0,
            marginTop: 12,
            fontSize: ".75rem",
          }}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(asset.url);
              toast("Media URL copied.");
            } catch {
              toast("Your browser could not copy the URL.", true);
            }
          }}
        >
          Copy URL
        </button>
      </div>
      {confirm && (
        <ConfirmDialog
          title="Delete this media?"
          description="This removes the asset permanently from the library and storage. Assets used by content or settings must be unlinked first."
          pending={pending}
          onClose={() => setConfirm(false)}
          onConfirm={() =>
            start(async () => {
              const r = await deleteMedia(asset.id);
              toast(r.ok ? "Media deleted." : r.error, !r.ok);
              setConfirm(false);
              if (r.ok) router.refresh();
            })
          }
        />
      )}
    </article>
  );
}
