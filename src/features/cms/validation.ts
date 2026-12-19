import { z } from "zod";
import { videoEmbed } from "@/lib/utils";
const text = (max = 15000) => z.string().trim().max(max).default("");
const name = z.string().trim().min(2).max(160);
const slug = z
  .string()
  .trim()
  .min(2)
  .max(160)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens.");
const relation = z.union([z.literal(""), z.uuid()]).transform((v) => v || null);
const video = text(500).refine(
  (v) => !v || videoEmbed(v) !== null,
  "Use a valid YouTube or Vimeo video link.",
);
const common = {
  status: z.enum(["DRAFT", "PUBLISHED"]),
  sortOrder: z.coerce.number().int().min(0).max(100000),
};
const seo = { seoTitle: text(70), seoDescription: text(170) };
const gallery = { galleryIds: z.array(z.uuid()).max(100).default([]) };
export const projectSchema = z.object({
  title: name,
  slug,
  excerpt: text(500),
  description: text(),
  client: text(160),
  location: text(250),
  projectDate: z
    .union([z.literal(""), z.iso.date()])
    .transform((v) => (v ? new Date(`${v}T00:00:00Z`) : null)),
  videoUrl: video,
  featured: z.boolean(),
  coverId: relation,
  serviceId: relation,
  categoryIds: z.array(z.uuid()).max(30),
  ...gallery,
  ...common,
  ...seo,
});
export const categorySchema = z.object({
  name,
  slug,
  description: text(1000),
  sortOrder: common.sortOrder,
});
export const serviceSchema = z.object({
  name,
  slug,
  excerpt: text(500),
  description: text(),
  coverId: relation,
  features: text(6000),
  process: text(6000),
  ...gallery,
  ...common,
  ...seo,
});
export const testimonialSchema = z.object({
  name,
  text: z.string().trim().min(5).max(6000),
  videoUrl: video,
  featured: z.boolean(),
  imageId: relation,
  projectId: relation,
  ...common,
});
export const teamSchema = z.object({
  name,
  designation: name,
  bio: text(6000),
  imageId: relation,
  socialLinks: text(2000).refine(
    (value) =>
      value
        .split("\n")
        .filter((line) => line.trim())
        .every((line) => {
          const [label, link] = line.split("|").map((p) => p.trim());
          try {
            return Boolean(label) && new URL(link).protocol === "https:";
          } catch {
            return false;
          }
        }),
    "Use Label | https://url on each line.",
  ),
  ...common,
});
