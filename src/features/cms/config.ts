export type ModuleName = "portfolio" | "categories" | "services" | "testimonials" | "team";
export type FieldConfig = {
  name: string;
  label: string;
  type?:
    | "text"
    | "textarea"
    | "number"
    | "date"
    | "checkbox"
    | "select"
    | "media"
    | "gallery"
    | "categories"
    | "service"
    | "project";
  required?: boolean;
  help?: string;
};
export const sharedFields: FieldConfig[] = [
  { name: "status", label: "Publication status", type: "select" },
  {
    name: "sortOrder",
    label: "Display order",
    type: "number",
    help: "Lower numbers appear first.",
  },
];
const seoFields: FieldConfig[] = [
  { name: "seoTitle", label: "SEO title" },
  { name: "seoDescription", label: "SEO description", type: "textarea" },
];
export const modules: Record<
  ModuleName,
  { title: string; singular: string; description: string; fields: FieldConfig[] }
> = {
  portfolio: {
    title: "Portfolio",
    singular: "Project",
    description: "A carefully curated collection of your work.",
    fields: [
      { name: "title", label: "Project title", required: true },
      { name: "slug", label: "URL slug", required: true },
      { name: "excerpt", label: "Short description", type: "textarea" },
      { name: "description", label: "The full story", type: "textarea" },
      { name: "coverId", label: "Cover photograph", type: "media" },
      {
        name: "galleryIds",
        label: "Gallery",
        type: "gallery",
        help: "Select photographs in display order.",
      },
      { name: "categoryIds", label: "Categories", type: "categories" },
      { name: "serviceId", label: "Related service", type: "service" },
      { name: "client", label: "Client / project information" },
      { name: "location", label: "Location" },
      { name: "projectDate", label: "Project date", type: "date" },
      { name: "videoUrl", label: "YouTube or Vimeo URL" },
      { name: "featured", label: "Featured project", type: "checkbox" },
      ...sharedFields,
      ...seoFields,
    ],
  },
  categories: {
    title: "Categories",
    singular: "Category",
    description: "Organize projects into meaningful collections.",
    fields: [
      { name: "name", label: "Name", required: true },
      { name: "slug", label: "URL slug", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "sortOrder", label: "Display order", type: "number" },
    ],
  },
  services: {
    title: "Services",
    singular: "Service",
    description: "Tell clients what you create and how you work.",
    fields: [
      { name: "name", label: "Service name", required: true },
      { name: "slug", label: "URL slug", required: true },
      { name: "excerpt", label: "Short description", type: "textarea" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "coverId", label: "Cover photograph", type: "media" },
      { name: "galleryIds", label: "Gallery", type: "gallery" },
      {
        name: "features",
        label: "What's included",
        type: "textarea",
        help: "One feature per line.",
      },
      { name: "process", label: "Your process", type: "textarea", help: "One step per line." },
      ...sharedFields,
      ...seoFields,
    ],
  },
  testimonials: {
    title: "Testimonials",
    singular: "Testimonial",
    description: "Kind words from the people behind your stories.",
    fields: [
      { name: "name", label: "Client name", required: true },
      { name: "text", label: "Feedback", type: "textarea", required: true },
      { name: "imageId", label: "Client photograph", type: "media" },
      { name: "videoUrl", label: "YouTube or Vimeo URL" },
      { name: "projectId", label: "Related project", type: "project" },
      { name: "featured", label: "Featured testimonial", type: "checkbox" },
      ...sharedFields,
    ],
  },
  team: {
    title: "Team",
    singular: "Team member",
    description: "Introduce the people who make the work.",
    fields: [
      { name: "name", label: "Full name", required: true },
      { name: "designation", label: "Designation", required: true },
      { name: "bio", label: "Biography", type: "textarea" },
      { name: "imageId", label: "Portrait", type: "media" },
      {
        name: "socialLinks",
        label: "Social links",
        type: "textarea",
        help: "One Label | https://url per line.",
      },
      ...sharedFields,
    ],
  },
};
export function isModule(value: string): value is ModuleName {
  return Object.hasOwn(modules, value);
}
