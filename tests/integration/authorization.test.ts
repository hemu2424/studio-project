import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
const session = vi.hoisted(() => ({ userId: "" }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`REDIRECT:${path}`);
  },
}));
vi.mock("@/lib/auth", () => ({
  getAuth: () => ({
    api: { getSession: async () => (session.userId ? { user: { id: session.userId } } : null) },
  }),
}));
import { requireAdmin } from "@/features/auth/guards";
import { db } from "@/lib/prisma";
describe("server-side editor authorization", () => {
  let id = "";
  beforeAll(async () => {
    const user = await db.user.create({
      data: { name: "Permission fixture", email: `${randomUUID()}@example.test`, role: "EDITOR" },
    });
    id = user.id;
    session.userId = id;
  });
  afterAll(async () => {
    await db.user.deleteMany({ where: { id } });
    await db.$disconnect();
  });
  it("allows approved content management", async () => {
    expect((await requireAdmin("portfolio")).id).toBe(id);
  });
  it("denies privileged operations even with a valid editor session", async () => {
    await expect(requireAdmin("users")).rejects.toThrow("permission");
    await expect(requireAdmin("settings")).rejects.toThrow("permission");
  });
  it("rejects a disabled identity with an otherwise valid session", async () => {
    await db.user.update({ where: { id }, data: { active: false } });
    await expect(requireAdmin("portfolio")).rejects.toThrow("REDIRECT:/admin/login");
  });
});
