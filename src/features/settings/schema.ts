import { z } from "zod";

const text = (fallback = "", max = 10000) => z.string().max(max).default(fallback);
const url = z
  .union([z.literal(""), z.url().refine((v) => v.startsWith("https://"), "Use an HTTPS URL")])
  .default("");
const mediaUrl = z
  .union([
    z.literal(""),
    z.url().refine((v) => {
      const u = new URL(v);
      return u.protocol === "https:" && u.hostname === "res.cloudinary.com";
    }, "Select a Cloudinary media URL"),
  ])
  .default("");
const color = (fallback: string) =>
  z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default(fallback);
export const settingsSchema = z.object({
  studioName: text("Your Studio", 100),
  tagline: text("Photography & Film", 160),
  logoUrl: mediaUrl,
  faviconUrl: mediaUrl,
  primaryColor: color("#f7f5f0"),
  secondaryColor: color("#20231e"),
  accentColor: color("#8c6745"),
  typography: z.enum(["editorial", "modern"]).default("editorial"),
  email: z.union([z.literal(""), z.email()]).default(""),
  phone: text("", 40),
  whatsapp: z
    .string()
    .regex(/^\+?[\d\s-]*$/)
    .max(30)
    .default(""),
  address: text("", 500),
  mapUrl: url,
  instagram: url,
  facebook: url,
  youtube: url,
  vimeo: url,
  otherLinks: text("", 2000),
  heroEyebrow: text("Photography. Film. Feeling.", 120),
  heroTitle: text("For the moments\nthat become everything.", 200),
  heroDescription: text(
    "Honest imagery. Thoughtfully crafted films. Stories that feel like you.",
    500,
  ),
  heroImageUrl: mediaUrl,
  homeIntroTitle: text("The art of paying attention.", 200),
  homeIntro: text(
    "We make space for the unscripted. The quiet in between. The way a moment feels, long after it has passed.",
    2000,
  ),
  homeIntroImageUrl: mediaUrl,
  contactHeading: text("Every story starts\nwith a conversation.", 200),
  footerText: text("Thoughtfully made. Deeply felt.", 500),
  showServices: z.boolean().default(true),
  showPortfolio: z.boolean().default(true),
  showTestimonials: z.boolean().default(true),
  showStudio: z.boolean().default(true),
  showTeam: z.boolean().default(true),
  showSocial: z.boolean().default(true),
  aboutTitle: text("A way of seeing.", 200),
  aboutIntro: text(),
  story: text(),
  philosophy: text(),
  mission: text(),
  vision: text(),
  achievements: text(),
  aboutImageUrl: mediaUrl,
  studioTitle: text("Space to create.", 200),
  studioDescription: text(),
  studioImageUrl: mediaUrl,
  equipment: text(),
  specifications: text(),
  facilities: text(),
  studioGallery: text(),
  rentalEnabled: z.boolean().default(false),
  rentalInformation: text(),
  privacyContent: text("", 50000),
  termsContent: text("", 50000),
  legalReviewed: z.boolean().default(false),
  defaultSeoTitle: text("Photography & Film Studio", 70),
  defaultSeoDescription: text(
    "Photography and films, made with care. Explore our work and tell us your story.",
    170,
  ),
  defaultOgImage: mediaUrl,
  allowIndexing: z.boolean().default(false),
  sitemapEnabled: z.boolean().default(true),
  analyticsEnabled: z.boolean().default(false),
  enquiryConfirmation: z.boolean().default(true),
});
export type StudioSettings = z.infer<typeof settingsSchema>;
export const defaultSettings = settingsSchema.parse({});

export type SettingField = {
  name: keyof StudioSettings;
  label: string;
  type?: "textarea" | "checkbox" | "color" | "media" | "select";
  help?: string;
};
export const settingGroups: { title: string; fields: SettingField[] }[] = [
  {
    title: "Brand identity",
    fields: [
      { name: "studioName", label: "Studio name" },
      { name: "tagline", label: "Tagline" },
      { name: "logoUrl", label: "Logo", type: "media" },
      { name: "faviconUrl", label: "Favicon", type: "media" },
      { name: "primaryColor", label: "Page background", type: "color" },
      { name: "secondaryColor", label: "Text color", type: "color" },
      { name: "accentColor", label: "Accent color", type: "color" },
      { name: "typography", label: "Typography", type: "select" },
    ],
  },
  {
    title: "Contact & social",
    fields: [
      { name: "email", label: "Public contact email" },
      { name: "phone", label: "Phone" },
      { name: "whatsapp", label: "WhatsApp number (with country code)" },
      { name: "address", label: "Address", type: "textarea" },
      { name: "mapUrl", label: "Map link" },
      { name: "instagram", label: "Instagram URL" },
      { name: "facebook", label: "Facebook URL" },
      { name: "youtube", label: "YouTube URL" },
      { name: "vimeo", label: "Vimeo URL" },
      {
        name: "otherLinks",
        label: "Additional social links",
        type: "textarea",
        help: "One Label | https://url per line.",
      },
    ],
  },
  {
    title: "Homepage",
    fields: [
      { name: "heroEyebrow", label: "Hero eyebrow" },
      { name: "heroTitle", label: "Hero headline", type: "textarea" },
      { name: "heroDescription", label: "Hero description", type: "textarea" },
      { name: "heroImageUrl", label: "Hero photograph", type: "media" },
      { name: "homeIntroTitle", label: "Introduction heading" },
      { name: "homeIntro", label: "Introduction", type: "textarea" },
      { name: "homeIntroImageUrl", label: "Introduction image", type: "media" },
      { name: "contactHeading", label: "Contact heading", type: "textarea" },
      { name: "footerText", label: "Footer text" },
    ],
  },
  {
    title: "Navigation & sections",
    fields: [
      "showServices",
      "showPortfolio",
      "showTestimonials",
      "showStudio",
      "showTeam",
      "showSocial",
    ].map((name) => ({
      name: name as keyof StudioSettings,
      label: name.replace("show", "Show "),
      type: "checkbox",
    })),
  },
  {
    title: "About the studio",
    fields: [
      { name: "aboutTitle", label: "Page title" },
      { name: "aboutIntro", label: "Introduction", type: "textarea" },
      { name: "aboutImageUrl", label: "About photograph", type: "media" },
      { name: "story", label: "Studio story", type: "textarea" },
      { name: "philosophy", label: "Philosophy", type: "textarea" },
      { name: "mission", label: "Mission", type: "textarea" },
      { name: "vision", label: "Vision", type: "textarea" },
      { name: "achievements", label: "Achievements (one per line)", type: "textarea" },
    ],
  },
  {
    title: "Studio & rental",
    fields: [
      { name: "studioTitle", label: "Page title" },
      { name: "studioDescription", label: "Description", type: "textarea" },
      { name: "studioImageUrl", label: "Studio photograph", type: "media" },
      {
        name: "studioGallery",
        label: "Gallery image URLs (one Cloudinary URL per line)",
        type: "textarea",
      },
      { name: "facilities", label: "Facilities (one per line)", type: "textarea" },
      { name: "equipment", label: "Equipment (one per line)", type: "textarea" },
      { name: "specifications", label: "Specifications (one per line)", type: "textarea" },
      { name: "rentalEnabled", label: "Enable rental information", type: "checkbox" },
      { name: "rentalInformation", label: "Rental information", type: "textarea" },
    ],
  },
  {
    title: "Legal & enquiries",
    fields: [
      {
        name: "privacyContent",
        label: "Privacy policy",
        type: "textarea",
        help: "Publish only client-reviewed legal copy.",
      },
      { name: "termsContent", label: "Terms and conditions", type: "textarea" },
      {
        name: "legalReviewed",
        label: "The client has reviewed and approved both legal pages",
        type: "checkbox",
      },
      { name: "enquiryConfirmation", label: "Send enquiry confirmation emails", type: "checkbox" },
      {
        name: "analyticsEnabled",
        label: "Enable privacy-focused first-party page counts",
        type: "checkbox",
      },
    ],
  },
];
