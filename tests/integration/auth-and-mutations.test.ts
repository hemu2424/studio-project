import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ origin: "http://localhost:3000" }),
}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`REDIRECT:${path}`);
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
import { db } from "@/lib/prisma";
import { getAuth } from "@/lib/auth";
import { saveContent } from "@/features/cms/actions";
describe("authentication and mutation boundaries", () => {
  let userId = "";
  const suffix = randomUUID(),
    email = `${suffix}@example.test`,
    password = `SecureTest-${suffix}`;
  beforeAll(async () => {
    const user = await db.user.create({
      data: {
        name: "Auth Integration",
        email,
        role: "EDITOR",
        accounts: {
          create: {
            providerId: "credential",
            accountId: suffix,
            password: await hashPassword(password),
          },
        },
      },
    });
    userId = user.id;
  });
  afterAll(async () => {
    await db.user.deleteMany({ where: { id: userId } });
    await db.$disconnect();
  });
  it("does not expose public registration", async () => {
    const response = await getAuth().handler(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "http://localhost:3000" },
        body: JSON.stringify({ name: "Unauthorized", email: `blocked-${email}`, password }),
      }),
    );
    expect(response.ok).toBe(false);
    expect(await db.user.findUnique({ where: { email: `blocked-${email}` } })).toBeNull();
  });
  it("rejects incorrect credentials", async () => {
    const response = await getAuth().handler(
      new Request("http://localhost:3000/api/auth/sign-in/email", {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "http://localhost:3000" },
        body: JSON.stringify({ email, password: "wrong-password" }),
      }),
    );
    expect(response.ok).toBe(false);
  });
  it("creates a server session for a valid credential", async () => {
    const response = await getAuth().handler(
      new Request("http://localhost:3000/api/auth/sign-in/email", {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "http://localhost:3000" },
        body: JSON.stringify({ email, password }),
      }),
    );
    expect(response.ok).toBe(true);
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");
    expect(await db.session.count({ where: { userId } })).toBeGreaterThan(0);
  });
  it("rejects unauthenticated content mutations even when called directly", async () => {
    await expect(saveContent("portfolio", null, { title: "Unauthorized" })).rejects.toThrow(
      "REDIRECT:/admin/login",
    );
  });
});
