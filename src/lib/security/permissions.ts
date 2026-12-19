export type AdminRole = "SUPER_ADMIN" | "EDITOR";
export function canManage(role: AdminRole, resource: string) {
  if (role === "SUPER_ADMIN") return true;
  return [
    "portfolio",
    "categories",
    "services",
    "media",
    "enquiries",
    "testimonials",
    "team",
  ].includes(resource);
}
