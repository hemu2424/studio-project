import "server-only";
import { createHash } from "node:crypto";
import { db } from "@/lib/prisma";
import { headers } from "next/headers";

export async function clientAddress() {
  const h = await headers();
  // Vercel overwrites x-vercel-forwarded-for. Never trust arbitrary forwarded headers locally.
  return process.env.VERCEL
    ? h.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || "unknown"
    : "local";
}
export async function rateLimit(scope: string, identity: string, limit: number, seconds: number) {
  const bucket = Math.floor(Date.now() / (seconds * 1000));
  const id = createHash("sha256").update(`${scope}:${identity}:${bucket}`).digest("hex");
  const row = await db.rateLimit.upsert({
    where: { id },
    create: { id, expiresAt: new Date((bucket + 1) * seconds * 1000) },
    update: { count: { increment: 1 } },
  });
  if (row.count > limit) throw new Error("Too many attempts. Please try again later.");
}
