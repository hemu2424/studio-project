import { z } from "zod";
export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(120),
  email: z.email("Enter a valid email address").max(254),
  phone: z
    .string()
    .trim()
    .regex(/^[+()\d\s-]{7,30}$/, "Enter a valid phone number"),
  serviceId: z.union([z.literal(""), z.uuid()]),
  eventDate: z.union([z.literal(""), z.iso.date()]),
  location: z.string().trim().max(250),
  message: z
    .string()
    .trim()
    .min(20, "Please share at least 20 characters about your plans")
    .max(5000),
  website: z.string().max(200),
  consent: z.literal(true, { error: "Please confirm we may contact you about this enquiry" }),
  submissionId: z.uuid(),
  turnstileToken: z.string().max(2048),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;
