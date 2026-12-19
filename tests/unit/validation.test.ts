import { describe, expect, it } from "vitest";
import { enquirySchema } from "@/features/enquiries/schema";
import { serviceSchema } from "@/features/cms/validation";
import { settingsSchema } from "@/features/settings/schema";
const enquiry = {
  fullName: "Test Visitor",
  email: "visitor@example.test",
  phone: "+91 99999 99999",
  serviceId: "",
  eventDate: "",
  location: "",
  message: "We would like to discuss a photography project.",
  website: "",
  consent: true,
  submissionId: "7a6cd535-d66f-4bf2-9a26-35b05fb5b345",
  turnstileToken: "",
};
describe("public enquiry validation", () => {
  it("accepts an optional date and service", () => {
    expect(enquirySchema.safeParse(enquiry).success).toBe(true);
  });
  it("rejects malformed contact data and missing consent", () => {
    for (const change of [
      { email: "invalid" },
      { phone: "abc" },
      { consent: false },
      { message: "short" },
      { eventDate: "2026-02-30" },
    ])
      expect(enquirySchema.safeParse({ ...enquiry, ...change }).success).toBe(false);
  });
  it("rejects oversized submissions", () => {
    expect(enquirySchema.safeParse({ ...enquiry, message: "x".repeat(5001) }).success).toBe(false);
  });
});
describe("content and branding validation", () => {
  it("rejects script URLs and arbitrary brand media hosts", () => {
    expect(settingsSchema.safeParse({ instagram: "javascript:alert(1)" }).success).toBe(false);
    expect(
      settingsSchema.safeParse({ heroImageUrl: "https://example.test/image.jpg" }).success,
    ).toBe(false);
    expect(settingsSchema.safeParse({ accentColor: "red;display:none" }).success).toBe(false);
  });
  it("rejects unsafe slugs", () => {
    expect(
      serviceSchema.safeParse({
        name: "Wedding photography",
        slug: "../admin",
        coverId: "",
        features: "",
        process: "",
        status: "DRAFT",
        sortOrder: 0,
      }).success,
    ).toBe(false);
  });
});
