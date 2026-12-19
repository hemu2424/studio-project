import { requireAdmin } from "@/features/auth/guards";
import { db } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { MediaUpload, MediaCard } from "@/components/forms/media-manager";
import { Pagination, pageNumber } from "@/components/ui/pagination";
export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string; page?: string }>;
}) {
  await requireAdmin("media");
  const { q = "", type = "", page: raw } = await searchParams,
    page = pageNumber(raw);
  const where: Prisma.MediaAssetWhereInput = {
    OR: [
      { title: { contains: q.slice(0, 150), mode: "insensitive" as const } },
      { alt: { contains: q.slice(0, 150), mode: "insensitive" as const } },
    ],
    type: type === "IMAGE" || type === "VIDEO" ? type : undefined,
  };
  const [rows, total] = await Promise.all([
    db.mediaAsset.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 12,
      skip: (page - 1) * 12,
    }),
    db.mediaAsset.count({ where }),
  ]);
  return (
    <>
      <div className="admin-title">
        <div>
          <h1>Media library</h1>
          <p>Your photographs and films. Ready for their next story.</p>
        </div>
        <span className="badge">{total} assets</span>
      </div>
      <MediaUpload />
      <form className="toolbar">
        <input
          className="input"
          name="q"
          aria-label="Search media"
          placeholder="Search your library…"
          defaultValue={q}
        />
        <select name="type" className="input" aria-label="Media type" defaultValue={type}>
          <option value="">All media</option>
          <option value="IMAGE">Images</option>
          <option value="VIDEO">Videos</option>
        </select>
        <button className="btn btn-small btn-outline">Apply</button>
      </form>
      {rows.length ? (
        <div className="media-grid">
          {rows.map(({ id, url, type, title, alt, bytes, width, height, format }) => (
            <MediaCard
              key={id}
              asset={{ id, url, type, title, alt, bytes, width, height, format }}
            />
          ))}
        </div>
      ) : (
        <div className="panel empty">
          <h3>A home for your work.</h3>
          <p>Upload your first photographs, or adjust your search.</p>
        </div>
      )}
      <Pagination page={page} total={total} path="/admin/media" query={{ q, type }} />
    </>
  );
}
