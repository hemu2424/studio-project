import { afterAll, describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { db } from "@/lib/prisma";
afterAll(() => db.$disconnect());
describe("database integrity on a disposable database", () => {
  it("prevents deleting referenced media and preserves shared media when content is deleted", async () => {
    const suffix = randomUUID();
    const media = await db.mediaAsset.create({
      data: {
        publicId: `integration/${suffix}`,
        url: `https://res.cloudinary.com/test/image/upload/${suffix}.jpg`,
        type: "IMAGE",
        format: "jpg",
        bytes: 1000,
        width: 800,
        height: 600,
        alt: "Integration fixture",
      },
    });
    const project = await db.portfolioProject.create({
      data: {
        title: "Integration project",
        slug: `integration-${suffix}`,
        coverId: media.id,
        gallery: { create: { mediaId: media.id } },
      },
    });
    try {
      await expect(db.mediaAsset.delete({ where: { id: media.id } })).rejects.toMatchObject({
        code: "P2003",
      });
      await db.portfolioProject.delete({ where: { id: project.id } });
      expect(await db.projectMedia.count({ where: { projectId: project.id } })).toBe(0);
      expect(await db.mediaAsset.findUnique({ where: { id: media.id } })).not.toBeNull();
    } finally {
      await db.portfolioProject.deleteMany({ where: { id: project.id } });
      await db.mediaAsset.deleteMany({ where: { id: media.id } });
    }
  });
  it("rolls back multi-step writes when a unique slug conflicts", async () => {
    const slug = `integration-${randomUUID()}`;
    const category = await db.portfolioCategory.create({ data: { name: "Original", slug } });
    try {
      await expect(
        db.$transaction(async (tx) => {
          await tx.portfolioCategory.update({
            where: { id: category.id },
            data: { name: "Changed" },
          });
          await tx.portfolioCategory.create({ data: { name: "Duplicate", slug } });
        }),
      ).rejects.toMatchObject({ code: "P2002" });
      expect(
        (await db.portfolioCategory.findUniqueOrThrow({ where: { id: category.id } })).name,
      ).toBe("Original");
    } finally {
      await db.portfolioCategory.delete({ where: { id: category.id } });
    }
  });
  it("enforces idempotent enquiry submissions", async () => {
    const submissionId = randomUUID();
    const data = {
      fullName: "Integration Visitor",
      email: "test@example.test",
      phone: "+1234567890",
      message: "Integration test enquiry message.",
      submissionId,
    };
    const row = await db.enquiry.create({ data });
    try {
      await expect(db.enquiry.create({ data })).rejects.toMatchObject({ code: "P2002" });
    } finally {
      await db.enquiry.delete({ where: { id: row.id } });
    }
  });
  it("removes user sessions and credentials when an account is deleted", async () => {
    const suffix = randomUUID();
    const user = await db.user.create({
      data: {
        name: "Integration Admin",
        email: `${suffix}@example.test`,
        accounts: {
          create: {
            accountId: suffix,
            providerId: "credential",
            password: "not-a-real-password-hash",
          },
        },
        sessions: { create: { token: suffix, expiresAt: new Date(Date.now() + 10000) } },
      },
    });
    await db.user.delete({ where: { id: user.id } });
    expect(await db.session.count({ where: { userId: user.id } })).toBe(0);
    expect(await db.account.count({ where: { userId: user.id } })).toBe(0);
  });
});
