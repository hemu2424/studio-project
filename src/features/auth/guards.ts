import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { canManage } from "@/lib/security/permissions";

export async function currentAdmin() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return null;
  return db.user.findFirst({
    where: { id: session.user.id, active: true },
    select: { id: true, name: true, email: true, role: true },
  });
}
export async function requireAdmin(resource?: string) {
  const user = await currentAdmin();
  if (!user) redirect("/admin/login");
  if (resource && !canManage(user.role, resource))
    throw new Error("You do not have permission to perform this action.");
  return user;
}
