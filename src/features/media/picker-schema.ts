import { z } from "zod";
export const mediaOptionSchema = z.object({
  id: z.uuid(),
  url: z.url(),
  title: z.string(),
  alt: z.string(),
  type: z.enum(["IMAGE", "VIDEO"]),
});
export type MediaOption = z.infer<typeof mediaOptionSchema>;
export const mediaSearchResponseSchema = z.object({
  rows: z.array(mediaOptionSchema),
  selected: z.array(mediaOptionSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
});
