import Link from "next/link";
import { headers } from "next/headers";
import { requireAdmin } from "@/features/auth/guards";
import { getAuth } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { SessionManager } from "@/components/forms/session-manager";
export default async function AccountPage() {
  const user = await requireAdmin();
  const [session, sessions] = await Promise.all([
    getAuth().api.getSession({ headers: await headers() }),
    db.session.findMany({
      where: { userId: user.id, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
      select: { id: true, userAgent: true, createdAt: true, expiresAt: true },
    }),
  ]);
  return (
    <>
      <div className="admin-title">
        <div>
          <h1>Your account</h1>
          <p>
            {user.name} · {user.email}
          </p>
        </div>
        <Link className="btn btn-outline" href="/admin/forgot-password">
          Reset password
        </Link>
      </div>
      <SessionManager
        currentId={session?.session.id || ""}
        sessions={sessions.map((s) => ({
          ...s,
          createdAt: s.createdAt.toISOString(),
          expiresAt: s.expiresAt.toISOString(),
        }))}
      />
    </>
  );
}
