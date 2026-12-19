"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Aperture,
  LayoutDashboard,
  Images,
  Tags,
  BriefcaseBusiness,
  Image as ImageIcon,
  Inbox,
  MessageSquareQuote,
  UsersRound,
  Users,
  Settings2,
  SearchCheck,
  ExternalLink,
  LogOut,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  UserRound,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { canManage, type AdminRole } from "@/lib/security/permissions";
import { initials } from "@/lib/utils";
import { ToastProvider, useToast } from "@/components/ui/feedback";

const navigation = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard, resource: "" },
  { label: "Portfolio", href: "/admin/portfolio", icon: Images, resource: "portfolio" },
  { label: "Categories", href: "/admin/categories", icon: Tags, resource: "categories" },
  { label: "Services", href: "/admin/services", icon: BriefcaseBusiness, resource: "services" },
  { label: "Media library", href: "/admin/media", icon: ImageIcon, resource: "media" },
  { label: "Enquiries", href: "/admin/enquiries", icon: Inbox, resource: "enquiries" },
  {
    label: "Testimonials",
    href: "/admin/testimonials",
    icon: MessageSquareQuote,
    resource: "testimonials",
  },
  { label: "Team", href: "/admin/team", icon: UsersRound, resource: "team" },
  { label: "Admin users", href: "/admin/users", icon: Users, resource: "users" },
  { label: "SEO", href: "/admin/seo", icon: SearchCheck, resource: "seo" },
  { label: "Website settings", href: "/admin/settings", icon: Settings2, resource: "settings" },
  { label: "Your account", href: "/admin/account", icon: UserRound, resource: "" },
];
type Props = { children: React.ReactNode; name: string; role: AdminRole; studioName: string };
export function AdminShell(props: Props) {
  return (
    <ToastProvider>
      <Shell {...props} />
    </ToastProvider>
  );
}
function Shell({ children, name, role, studioName }: Props) {
  const path = usePathname(),
    router = useRouter(),
    toast = useToast();
  const [open, setOpen] = useState(false),
    [collapsed, setCollapsed] = useState(false),
    [signingOut, setSigningOut] = useState(false);
  const active = navigation.find((n) =>
    n.href === "/admin" ? path === n.href : path.startsWith(n.href),
  );
  async function logout() {
    setSigningOut(true);
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error();
      router.push("/admin/login");
      router.refresh();
    } catch {
      toast("Could not sign out. Please try again.", true);
      setSigningOut(false);
    }
  }
  return (
    <div className="admin-root">
      {open && (
        <button
          className="menu-shade"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`admin-sidebar ${open ? "open" : ""} ${collapsed ? "collapsed" : ""}`}
        aria-label="Admin navigation"
      >
        <Link className="brand" href="/admin">
          <Aperture size={27} />
          <span className="brand-name">
            Studio<small>Content management</small>
          </span>
        </Link>
        <nav className="admin-nav">
          {navigation
            .filter((n) => !n.resource || canManage(role, n.resource))
            .map((n) => (
              <Link
                href={n.href}
                key={n.href}
                title={n.label}
                className={active?.href === n.href ? "active" : ""}
                aria-current={active?.href === n.href ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <n.icon size={18} strokeWidth={1.6} />
                <span className="nav-label">{n.label}</span>
              </Link>
            ))}
        </nav>
        <button
          className="icon-button collapsible-admin collapse-control"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
        <div className="admin-sidebar-footer">
          <p className="muted">Your work. Beautifully managed.</p>
          <Link className="row" href="/" target="_blank" rel="noopener">
            View website <ExternalLink size={14} />
          </Link>
        </div>
      </aside>
      <div className="admin-shell">
        <header className="admin-topbar">
          <div className="row">
            <button
              className="icon-button admin-mobile-toggle"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-label="Toggle navigation"
            >
              {open ? <X size={19} /> : <Menu size={19} />}
            </button>
            <span>{active?.label || "Studio dashboard"}</span>
            <small>{studioName}</small>
          </div>
          <div className="row">
            <span className="avatar">{initials(name)}</span>
            <span className="user-name" style={{ fontSize: ".8rem" }}>
              {name}
              <small style={{ display: "block", fontSize: ".65rem" }}>
                {role === "SUPER_ADMIN" ? "Super admin" : "Editor"}
              </small>
            </span>
            <button
              className="icon-button"
              aria-label="Sign out"
              onClick={logout}
              disabled={signingOut}
            >
              <LogOut size={17} />
            </button>
          </div>
        </header>
        <main id="main-content" className="admin-main">
          {children}
        </main>
      </div>
    </div>
  );
}
