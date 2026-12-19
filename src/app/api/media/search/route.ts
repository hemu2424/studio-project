import { z } from "zod";
import { currentAdmin } from "@/features/auth/guards";
import { canManage } from "@/lib/security/permissions";
import { db } from "@/lib/prisma";

const pageSize = 24;
const querySchema = z.object({
  q: z.string().trim().max(150),
  page: z.coerce.number().int().min(1).max(10000),
  ids: z.array(z.uuid()).max(100),
  urls: z.array(z.url().max(1000)).max(100),
});
const select = { id: true, url: true, title: true, alt: true, type: true } as const;

export async function GET(request: Request) {
  const user = await currentAdmin();
  if (!user || !canManage(user.role, "media"))
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  const params = new URL(request.url).searchParams;
  const parsed = querySchema.safeParse({
    q: params.get("q") || "",
    page: params.get("page") || "1",
    ids: params.getAll("id"),
    urls: params.getAll("url"),
  });
  if (!parsed.success) return Response.json({ error: "Invalid search request." }, { status: 400 });
  const { q, page, ids, urls } = parsed.data;
  const where = {
    type: "IMAGE" as const,
    OR: [
      { title: { contains: q, mode: "insensitive" as const } },
      { alt: { contains: q, mode: "insensitive" as const } },
    ],
  };
  try {
    const [rows, total, selected] = await Promise.all([
      db.mediaAsset.findMany({
        where,
        select,
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        take: pageSize,
        skip: (page - 1) * pageSize,
      }),
      db.mediaAsset.count({ where }),
      ids.length || urls.length
        ? db.mediaAsset.findMany({
            where: { type: "IMAGE", OR: [{ id: { in: ids } }, { url: { in: urls } }] },
            select,
            take: 100,
          })
        : Promise.resolve([]),
    ]);
    return Response.json({ rows, total, selected, page, pageSize });
  } catch {
    console.error("Media picker search failed");
    return Response.json(
      { error: "The library could not be loaded. Please try again." },
      { status: 503 },
    );
  }
}
