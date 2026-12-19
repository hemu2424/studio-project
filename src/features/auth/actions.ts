"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "./guards";
import { db } from "@/lib/prisma";
import { assertOrigin } from "@/lib/security/origin";
import { mutationError, type MutationResult } from "@/features/cms/actions";
export async function revokeOwnSession(id: string): Promise<MutationResult> {
  const user = await requireAdmin();
  try {
    await assertOrigin();
    z.uuid().parse(id);
    await db.$transaction([
      db.session.deleteMany({ where: { id, userId: user.id } }),
      db.activityLog.create({
        data: { actorId: user.id, action: "Revoked own session", entity: "sessions" },
      }),
    ]);
    revalidatePath("/admin/account");
    return { ok: true };
  } catch (error) {
    return mutationError(error);
  }
}
