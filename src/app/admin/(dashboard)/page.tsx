import Link from "next/link";
import { Plus, ImagePlus, Inbox, Settings2 } from "lucide-react";
import { requireAdmin } from "@/features/auth/guards";
import { db } from "@/lib/prisma";
import { formatDate, initials } from "@/lib/utils";
import { canManage } from "@/lib/security/permissions";
import { getSettings } from "@/features/settings/queries";
export default async function DashboardPage() {
  const user = await requireAdmin();
  const [
    projects,
    published,
    services,
    enquiries,
    unread,
    recent,
    activity,
    settings,
    pendingEmails,
    mediaCount,
    pageViews,
  ] = await Promise.all([
    db.portfolioProject.count(),
    db.portfolioProject.count({ where: { status: "PUBLISHED" } }),
    db.service.count(),
    db.enquiry.count(),
    db.enquiry.count({ where: { status: "NEW" } }),
    db.enquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { service: { select: { name: true } } },
    }),
    db.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { actor: { select: { name: true } } },
    }),
    getSettings(),
    db.emailDelivery.count({ where: { sentAt: null } }),
    db.mediaAsset.count(),
    db.pageView.aggregate({ _sum: { count: true } }),
  ]);
  const cards = [
    { label: "Portfolio projects", value: projects, foot: `${published} published` },
    { label: "Services", value: services, foot: "Your creative offering" },
    { label: "Total enquiries", value: enquiries, foot: `${unread} new enquiries` },
    { label: "Media assets", value: mediaCount, foot: "In your shared library" },
  ];
  return (
    <>
      <div className="admin-title">
        <div>
          <p className="eyebrow" style={{ marginBottom: 10 }}>
            Your studio, at a glance
          </p>
          <h1>Hello, {user.name.split(" ")[0]}.</h1>
          <p>A little organization. More time for the work you love.</p>
        </div>
        <Link className="btn" href="/admin/portfolio/new">
          <Plus size={17} />
          New project
        </Link>
      </div>
      {canManage(user.role, "settings") && (!settings.heroImageUrl || !settings.legalReviewed) && (
        <div className="notice">
          Your website is taking shape.{" "}
          {!settings.heroImageUrl && "Add your hero photograph and branding. "}
          {!settings.legalReviewed && "Add and approve legal copy to enable enquiries. "}
          <Link className="text-link" href="/admin/settings">
            Open website settings
          </Link>
        </div>
      )}
      <div className="stat-grid">
        {cards.map((c) => (
          <div className="stat-card" key={c.label}>
            <p>{c.label}</p>
            <div className="stat-value">{c.value}</div>
            <div className="stat-foot">{c.foot}</div>
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <div className="panel">
          <div className="panel-heading">
            <h2>Recent enquiries</h2>
            <Link className="text-link" href="/admin/enquiries">
              View all
            </Link>
          </div>
          {recent.length ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Service</th>
                    <th>Status</th>
                    <th>Received</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <Link href={`/admin/enquiries/${r.id}`}>{r.fullName}</Link>
                      </td>
                      <td>{r.service?.name || "General enquiry"}</td>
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
              <Inbox size={30} style={{ margin: "0 auto 15px" }} />
              <h3>Your next story is on its way.</h3>
              <p>Enquiries will appear here when someone reaches out.</p>
            </div>
          )}
        </div>
        <div className="panel">
          <div className="panel-heading">
            <h2>Recent activity</h2>
          </div>
          {activity.length ? (
            activity.map((a) => (
              <div className="activity-item" key={a.id}>
                <span className="avatar">{initials(a.actor?.name || "System")}</span>
                <div>
                  <p>
                    {a.action} {a.entity}
                  </p>
                  <small>
                    {a.actor?.name || "System"} · {formatDate(a.createdAt)}
                  </small>
                </div>
              </div>
            ))
          ) : (
            <p className="muted">Your team’s activity will appear here.</p>
          )}
        </div>
      </div>
      <div className="panel">
        <div className="panel-heading">
          <h2>Make something beautiful.</h2>
        </div>
        <div className="row">
          <Link className="btn btn-outline" href="/admin/portfolio/new">
            <Plus size={17} />
            Add project
          </Link>
          <Link className="btn btn-outline" href="/admin/media">
            <ImagePlus size={17} />
            Upload photographs
          </Link>
          <Link className="btn btn-outline" href="/admin/enquiries">
            <Inbox size={17} />
            Manage enquiries
          </Link>
          {canManage(user.role, "settings") && (
            <Link className="btn btn-outline" href="/admin/settings">
              <Settings2 size={17} />
              Website settings
            </Link>
          )}
        </div>
      </div>
      {canManage(user.role, "settings") && (
        <div className="panel">
          <h2>Delivery & insights</h2>
          <p className="muted">
            {pendingEmails} pending email {pendingEmails === 1 ? "delivery" : "deliveries"}. Retry
            pending deliveries in Admin users.{" "}
            {settings.analyticsEnabled
              ? `${pageViews._sum.count ?? 0} first-party page views recorded.`
              : "Page counting is disabled. Enable it in website settings if needed."}
          </p>
        </div>
      )}
    </>
  );
}
