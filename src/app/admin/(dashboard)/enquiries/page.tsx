import Link from "next/link";
import { db } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { requireAdmin } from "@/features/auth/guards";
import { formatDate } from "@/lib/utils";
import { Pagination, pageNumber } from "@/components/ui/pagination";
export default async function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  await requireAdmin("enquiries");
  const { q = "", status = "", page: raw } = await searchParams,
    page = pageNumber(raw);
  const filter = { contains: q.slice(0, 150), mode: "insensitive" as const };
  const where: Prisma.EnquiryWhereInput = {
    OR: [{ fullName: filter }, { email: filter }, { phone: filter }],
    status:
      status === "NEW" || status === "CONTACTED" || status === "IN_PROGRESS" || status === "CLOSED"
        ? status
        : undefined,
  };
  const [rows, total] = await Promise.all([
    db.enquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 12,
      skip: (page - 1) * 12,
      include: { service: { select: { name: true } } },
    }),
    db.enquiry.count({ where }),
  ]);
  return (
    <>
      <div className="admin-title">
        <div>
          <h1>Enquiries</h1>
          <p>Good conversations become great stories.</p>
        </div>
        <span className="badge">{total} enquiries</span>
      </div>
      <form className="toolbar">
        <input
          name="q"
          className="input"
          aria-label="Search enquiries"
          placeholder="Search by name, email or phone…"
          defaultValue={q}
        />
        <select className="input" name="status" defaultValue={status} aria-label="Enquiry status">
          <option value="">All statuses</option>
          {["NEW", "CONTACTED", "IN_PROGRESS", "CLOSED"].map((s) => (
            <option key={s} value={s}>
              {s.replaceAll("_", " ")}
            </option>
          ))}
        </select>
        <button className="btn btn-small btn-outline">Apply</button>
      </form>
      <div className="panel">
        {rows.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Service</th>
                  <th>Event date</th>
                  <th>Status</th>
                  <th>Received</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <Link href={`/admin/enquiries/${r.id}`}>{r.fullName}</Link>
                      <small className="muted" style={{ display: "block" }}>
                        {r.email}
                      </small>
                    </td>
                    <td>{r.service?.name || "General enquiry"}</td>
                    <td>{r.eventDate ? formatDate(r.eventDate) : "Not specified"}</td>
                    <td>
                      <span className={`badge badge-${r.status.toLowerCase()}`}>
                        {r.status.replaceAll("_", " ")}
                      </span>
                    </td>
                    <td>{formatDate(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">
            <h3>No enquiries to show.</h3>
            <p>New conversations will appear here.</p>
          </div>
        )}
      </div>
      <Pagination page={page} total={total} path="/admin/enquiries" query={{ q, status }} />
    </>
  );
}
