import { afterAll, describe, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ origin: "http://localhost:3000" }),
}));
vi.mock("next/server", () => ({ after: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/features/settings/queries", async () => {
  const { defaultSettings } = await import("@/features/settings/schema");
  return {
    getSettings: async () => ({
      ...defaultSettings,
      legalReviewed: true,
      enquiryConfirmation: true,
    }),
  };
});
import { db } from "@/lib/prisma";
import { submitEnquiry } from "@/features/enquiries/actions";
afterAll(() => db.$disconnect());
describe("enquiry persistence and notification outbox", () => {
  it("stores one enquiry and one confirmation for a repeated submission", async () => {
    const submissionId = randomUUID();
    const input = {
      fullName: "Integration Visitor",
      email: "enquiry@example.test",
      phone: "+12345678901",
      serviceId: "",
      eventDate: "",
      location: "",
      message: "We would love to discuss our upcoming photography plans.",
      website: "",
      consent: true,
      submissionId,
      turnstileToken: "",
    };
    try {
      expect(await submitEnquiry(input)).toMatchObject({ ok: true });
      expect(await submitEnquiry(input)).toMatchObject({ ok: true });
      const rows = await db.enquiry.findMany({ where: { submissionId } });
      expect(rows).toHaveLength(1);
      expect(
        await db.emailDelivery.count({ where: { key: `enquiry-${rows[0].id}-visitor` } }),
      ).toBe(1);
    } finally {
      const row = await db.enquiry.findUnique({ where: { submissionId } });
      if (row) {
        await db.emailDelivery.deleteMany({ where: { key: { startsWith: `enquiry-${row.id}-` } } });
        await db.enquiry.delete({ where: { id: row.id } });
      }
    }
  });
  it("rejects an invalid service without creating an enquiry", async () => {
    const submissionId = randomUUID();
    const result = await submitEnquiry({
      fullName: "Integration Visitor",
      email: "enquiry@example.test",
      phone: "+12345678901",
      serviceId: randomUUID(),
      eventDate: "",
      location: "",
      message: "We would love to discuss our upcoming photography plans.",
      website: "",
      consent: true,
      submissionId,
      turnstileToken: "",
    });
    expect(result.ok).toBe(false);
    expect(await db.enquiry.findUnique({ where: { submissionId } })).toBeNull();
  });
});
