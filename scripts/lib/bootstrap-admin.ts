import { hashPassword } from "better-auth/crypto";
import { z } from "zod";
import { db } from "../../src/lib/prisma";
export async function bootstrapAdmin(input: unknown) {
  const data = z
    .object({
      email: z.email().transform((v) => v.toLowerCase()),
      name: z.string().trim().min(2).max(120),
      password: z.string().min(8).max(128),
    })
    .parse(input);
  const password = await hashPassword(data.password);
  await db.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(72834011)`;
    if (await tx.user.count({ where: { role: "SUPER_ADMIN" } }))
      throw new Error("An administrator already exists. Use the admin invitation flow.");
    const user = await tx.user.create({
      data: {
        email: data.email,
        name: data.name,
        role: "SUPER_ADMIN",
        active: true,
        emailVerified: true,
      },
    });
    await tx.account.create({
      data: { userId: user.id, providerId: "credential", accountId: user.id, password },
    });
    await tx.activityLog.create({
      data: {
        actorId: user.id,
        action: "Bootstrapped administrator",
        entity: "users",
        entityId: user.id,
      },
    });
  });
}
