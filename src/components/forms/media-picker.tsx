"use client";
import Image from "next/image";
import { useEffect, useId, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, X } from "lucide-react";
import { mediaSearchResponseSchema, type MediaOption } from "@/features/media/picker-schema";
export type { MediaOption } from "@/features/media/picker-schema";

export function MediaPicker({
  media,
  selected,
  selectedUrls = [],
  onChange,
  multiple = false,
}: {
  media: MediaOption[];
  selected: string[];
  selectedUrls?: string[];
  onChange: (ids: string[], assets: MediaOption[]) => void;
  multiple?: boolean;
}) {
  const inputId = useId();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState(media.filter((m) => m.type === "IMAGE").slice(0, 24));
  const [known, setKnown] = useState(media);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const selectedKey = selected.join(",");
  const urlsKey = JSON.stringify(selectedUrls);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      const params = new URLSearchParams({ q: search, page: String(page) });
      for (const id of selectedKey.split(",").filter(Boolean)) params.append("id", id);
      for (const url of JSON.parse(urlsKey) as string[]) if (url) params.append("url", url);
      try {
        const response = await fetch(`/api/media/search?${params}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok)
          throw new Error(
            response.status === 401
              ? "Your session has ended. Sign in again to browse the library."
              : "The image library could not be loaded.",
          );
        const result = mediaSearchResponseSchema.parse(await response.json());
        if (controller.signal.aborted) return;
        setRows(result.rows);
        setTotal(result.total);
        setError("");
        setKnown((previous) =>
          Array.from(
            new Map(
              [...previous, ...result.rows, ...result.selected].map((asset) => [asset.id, asset]),
            ).values(),
          ),
        );
      } catch (cause) {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error ? cause.message : "The image library could not be loaded.",
          );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, page, selectedKey, urlsKey, retry]);

  const byId = useMemo(() => new Map(known.map((asset) => [asset.id, asset])), [known]);
  const effectiveIds = selected.length
    ? selected
    : selectedUrls.flatMap((url) => {
        const asset = known.find((item) => item.url === url);
        return asset ? [asset.id] : [];
      });
  function update(ids: string[]) {
    onChange(
      ids,
      ids.flatMap((id) => {
        const asset = byId.get(id);
        return asset ? [asset] : [];
      }),
    );
  }
  function toggle(id: string) {
    update(
      effectiveIds.includes(id)
        ? effectiveIds.filter((value) => value !== id)
        : multiple
          ? [...effectiveIds, id]
          : [id],
    );
  }
  function move(index: number, direction: number) {
    const ids = [...effectiveIds],
      target = index + direction;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    update(ids);
  }
  const pages = Math.max(1, Math.ceil(total / 24));
  return (
    <div>
      <div className="media-picker" aria-busy={loading}>
        <label htmlFor={inputId} className="sr-only">
          Search image library
        </label>
        <input
          id={inputId}
          className="input"
          type="search"
          maxLength={150}
          placeholder="Search all library images…"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
            setLoading(true);
          }}
          style={{ marginBottom: 10 }}
        />
        {error ? (
          <div className="notice notice-error" role="alert">
            <p>{error}</p>
            <button
              type="button"
              className="btn btn-small btn-outline"
              onClick={() => {
                setLoading(true);
                setRetry((value) => value + 1);
              }}
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <div className="media-options">
              {rows.map((asset) => (
                <label
                  className={`media-option ${effectiveIds.includes(asset.id) ? "selected" : ""}`}
                  key={asset.id}
                >
                  <input
                    type="checkbox"
                    aria-label={asset.title || asset.alt}
                    checked={effectiveIds.includes(asset.id)}
                    disabled={
                      multiple && effectiveIds.length >= 100 && !effectiveIds.includes(asset.id)
                    }
                    onChange={() => toggle(asset.id)}
                  />
                  <Image src={asset.url} alt="" fill sizes="120px" />
                  <span>{asset.title}</span>
                </label>
              ))}
            </div>
            {!rows.length && !loading && (
              <p className="muted" style={{ fontSize: ".8rem" }}>
                {search
                  ? "No images match this search."
                  : "No images yet. Upload photographs in Media library first."}
              </p>
            )}
            <div className="row between" style={{ marginTop: 12 }}>
              <small role="status">
                {loading ? "Loading images…" : `${total} images · Page ${page} of ${pages}`}
              </small>
              <div className="row">
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Previous image page"
                  disabled={loading || page <= 1}
                  onClick={() => {
                    setPage(page - 1);
                    setLoading(true);
                  }}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Next image page"
                  disabled={loading || page >= pages}
                  onClick={() => {
                    setPage(page + 1);
                    setLoading(true);
                  }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
      {effectiveIds.length > 0 && (
        <ol
          className="selection-order"
          aria-label={multiple ? "Gallery display order" : "Selected image"}
        >
          {effectiveIds.map((id, index) => {
            const asset = byId.get(id),
              name = asset?.title || "Selected image";
            return (
              <li key={id}>
                <span>
                  {multiple && `${index + 1}. `}
                  {name}
                </span>
                <div className="row">
                  {multiple && (
                    <>
                      <button
                        type="button"
                        className="icon-button"
                        disabled={index === 0}
                        aria-label={`Move ${name} earlier`}
                        onClick={() => move(index, -1)}
                      >
                        <ChevronUp size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-button"
                        disabled={index === effectiveIds.length - 1}
                        aria-label={`Move ${name} later`}
                        onClick={() => move(index, 1)}
                      >
                        <ChevronDown size={15} />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Remove ${name}`}
                    onClick={() => toggle(id)}
                  >
                    <X size={15} />
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
