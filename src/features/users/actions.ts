"use server";
import { randomBytes } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/prisma";
import { getAuth } from "@/lib/auth";
import { requireAdmin } from "@/features/auth/guards";
import { assertOrigin } from "@/lib/security/origin";
import { mutationError, type MutationResult } from "@/features/cms/actions";
import { appUrl } from "@/lib/env";
import { rateLimit } from "@/lib/security/rate-limit";
import { isEmailConfigured } from "@/lib/email/config";

export async function inviteAdmin(input: unknown): Promise<MutationResult> {
  const actor = await requireAdmin("users");
  try {
    await assertOrigin();
    await rateLimit("admin-invite", actor.id, 20, 3600);
    if (!isEmailConfigured())
      throw new Error("Email must be configured before inviting administrators.");
    const data = z
      .object({
        name: z.string().trim().min(2).max(120),
        email: z.email().transform((v) => v.toLowerCase()),
        role: z.enum(["SUPER_ADMIN", "EDITOR"]),
      })
      .parse(input);
    const password = await hashPassword(randomBytes(48).toString("base64url"));
    const user = await db.$transaction(async (tx) => {
      const user = await tx.user.create({ data });
      await tx.account.create({
        data: { userId: user.id, accountId: user.id, providerId: "credential", password },
      });
      await tx.activityLog.create({
        data: { actorId: actor.id, action: "Invited", entity: "users", entityId: user.id },
      });
      return user;
    });
    await getAuth().api.requestPasswordReset({
      headers: await headers(),
      body: { email: user.email, redirectTo: `${appUrl()}/admin/reset-password` },
    });
    revalidatePath("/admin/users");
    return { ok: true };
  } catch (error) {
    return mutationError(error);
  }
}
export async function updateAdmin(
  id: string,
  role: string,
  active: boolean,
): Promise<MutationResult> {
  const actor = await requireAdmin("users");
  try {
    await assertOrigin();
    z.uuid().parse(id);
    const nextRole = z.enum(["SUPER_ADMIN", "EDITOR"]).parse(role);
    if (id === actor.id)
      throw new Error("You cannot change your own access here. Ask another super admin.");
    await db.$transaction(async (tx) => {
      // Lock all super admins to serialize last-admin checks.
      await tx.$queryRaw`SELECT id FROM "User" WHERE role = 'SUPER_ADMIN' FOR UPDATE`;
      const current = await tx.user.findUniqueOrThrow({ where: { id } });
      if (
        current.role === "SUPER_ADMIN" &&
        current.active &&
        (!active || nextRole !== "SUPER_ADMIN") &&
        (await tx.user.count({ where: { role: "SUPER_ADMIN", active: true } })) <= 1
      )
        throw new Error("The last active super admin cannot be disabled or demoted.");
      await tx.user.update({ where: { id }, data: { role: nextRole, active } });
      await tx.session.deleteMany({ where: { userId: id } });
      await tx.activityLog.create({
        data: { actorId: actor.id, action: "Changed access", entity: "users", entityId: id },
      });
    });
    revalidatePath("/admin/users");
    return { ok: true };
  } catch (error) {
    return mutationError(error);
  }
}
export async function revokeSessions(id: string): Promise<MutationResult> {
  const actor = await requireAdmin("users");
  try {
    await assertOrigin();
    z.uuid().parse(id);
    await db.$transaction([
      db.session.deleteMany({ where: { userId: id } }),
      db.activityLog.create({
        data: { actorId: actor.id, action: "Revoked sessions", entity: "users", entityId: id },
      }),
    ]);
    revalidatePath("/admin/users");
    return { ok: true };
  } catch (error) {
    return mutationError(error);
  }
}

export async function resendAdminLink(id: string): Promise<MutationResult> {
  const actor = await requireAdmin("users");
  try {
    await assertOrigin();
    z.uuid().parse(id);
    await rateLimit("admin-password-link", actor.id, 20, 3600);
    if (!isEmailConfigured())
      throw new Error("Email must be configured before sending password links.");
    const user = await db.user.findFirst({ where: { id, active: true }, select: { email: true } });
    if (!user) throw new Error("Select an active administrator.");
    await getAuth().api.requestPasswordReset({
      headers: await headers(),
      body: { email: user.email, redirectTo: `${appUrl()}/admin/reset-password` },
    });
    await db.activityLog.create({
      data: { actorId: actor.id, action: "Requested password link", entity: "users", entityId: id },
    });
    return { ok: true };
  } catch (error) {
    return mutationError(error);
  }
}
