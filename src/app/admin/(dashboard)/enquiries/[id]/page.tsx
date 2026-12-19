import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail, Phone } from "lucide-react";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/features/auth/guards";
import { EnquiryEditor } from "@/components/forms/enquiry-editor";
import { formatDate } from "@/lib/utils";
export default async function EnquiryDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("enquiries");
  const { id } = await params;
  const row = await db.enquiry.findUnique({
    where: { id },
    include: {
      service: true,
      notes: { orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
    },
  });
  if (!row) notFound();
  return (
    <>
      <Link className="text-link" href="/admin/enquiries" style={{ marginBottom: 25 }}>
        Back to enquiries
      </Link>
      <div className="admin-title">
        <div>
          <h1>{row.fullName}</h1>
          <p>Received {formatDate(row.createdAt)}</p>
        </div>
        <span className={`badge badge-${row.status.toLowerCase()}`}>
          {row.status.replaceAll("_", " ")}
        </span>
      </div>
      <div className="dashboard-grid">
        <div>
          <div className="panel">
            <h2>The enquiry</h2>
            <dl className="detail-meta">
              <div>
                <dt>Service</dt>
                <dd>{row.service?.name || "General enquiry"}</dd>
              </div>
              <div>
                <dt>Event date</dt>
                <dd>{row.eventDate ? formatDate(row.eventDate) : "Not specified"}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{row.location || "Not specified"}</dd>
              </div>
            </dl>
            <p className="prose">{row.message}</p>
            <hr className="rule" />
            <div className="row">
              <a className="btn btn-outline" href={`mailto:${row.email}`}>
                <Mail size={16} />
                {row.email}
              </a>
              <a className="btn btn-outline" href={`tel:${row.phone.replace(/[^+\d]/g, "")}`}>
                <Phone size={16} />
                {row.phone}
              </a>
            </div>
          </div>
          <div className="panel">
            <h2>Notes & status history</h2>
            {row.notes.length ? (
              row.notes.map((n) => (
                <div className="note" key={n.id}>
                  <p>{n.text}</p>
                  <small>
                    {n.author?.name || "Former team member"} · {formatDate(n.createdAt)}
                  </small>
                </div>
              ))
            ) : (
              <p className="muted">No notes yet. Add the details that matter.</p>
            )}
          </div>
        </div>
        <EnquiryEditor id={row.id} initialStatus={row.status} />
      </div>
    </>
  );
}
