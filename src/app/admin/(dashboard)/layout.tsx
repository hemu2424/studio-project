import { requireAdmin } from "@/features/auth/guards";
import { getSettings } from "@/features/settings/queries";
import { AdminShell } from "@/components/layout/admin-shell";
export const dynamic = "force-dynamic";
export const metadata = { title: "Studio CMS", robots: { index: false, follow: false } };
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const settings = await getSettings();
  return (
    <AdminShell name={user.name} role={user.role} studioName={settings.studioName}>
      {children}
    </AdminShell>
  );
}
