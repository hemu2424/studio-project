import { db } from "@/lib/prisma";
import { requireAdmin } from "@/features/auth/guards";
import { UsersManager } from "@/components/forms/users-manager";
export default async function UsersPage() {
  const actor = await requireAdmin("users");
  const [users, pendingEmails, pendingDeletions] = await Promise.all([
    db.user.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        active: true,
        createdAt: true,
        _count: { select: { sessions: { where: { expiresAt: { gt: new Date() } } } } },
      },
    }),
    db.emailDelivery.count({ where: { sentAt: null } }),
    db.mediaDeletion.count(),
  ]);
  return (
    <>
      <div className="admin-title">
        <div>
          <h1>Admin users</h1>
          <p>The people trusted with your studio’s stories.</p>
        </div>
      </div>
      <UsersManager
        users={users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          active: u.active,
          createdAt: u.createdAt.toISOString(),
          sessions: u._count.sessions,
        }))}
        actorId={actor.id}
        pendingEmails={pendingEmails}
        pendingDeletions={pendingDeletions}
      />
    </>
  );
}
