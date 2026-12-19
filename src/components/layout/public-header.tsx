"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import type { StudioSettings } from "@/features/settings/schema";
export function PublicHeader({ settings: s }: { settings: StudioSettings }) {
  const [open, setOpen] = useState(false),
    path = usePathname();
  const links = [
    { label: "Our work", href: "/portfolio", show: s.showPortfolio },
    { label: "About", href: "/about", show: true },
    { label: "Services", href: "/services", show: s.showServices },
    { label: "The studio", href: "/studio", show: s.showStudio },
  ].filter((l) => l.show);
  return (
    <header className="site-header">
      <div className="container">
        <Link href="/" className="brand" aria-label={`${s.studioName} home`}>
          {s.logoUrl ? (
            <Image
              src={s.logoUrl}
              alt={s.studioName}
              width={180}
              height={60}
              className="brand-logo"
              priority
            />
          ) : (
            <span>
              {s.studioName}
              <small>{s.tagline}</small>
            </span>
          )}
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={path.startsWith(l.href) ? "page" : undefined}
            >
              {l.label}
            </Link>
          ))}
          <Link className="btn btn-outline btn-small" href="/contact">
            Let’s create together
          </Link>
        </nav>
        <div className="mobile-nav">
          <button
            className="icon-button"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="public-mobile-menu"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
          {open && (
            <nav
              className="mobile-menu"
              id="public-mobile-menu"
              aria-label="Mobile navigation"
              onKeyDown={(e) => {
                if (e.key === "Escape") setOpen(false);
              }}
            >
              {[...links, { href: "/contact", label: "Get in touch" }].map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
                  {l.label}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
