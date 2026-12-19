import Link from "next/link";
import type { StudioSettings } from "@/features/settings/schema";
import { lines, publicHttpUrl } from "@/lib/utils";
export function SocialLinks({ settings: s }: { settings: StudioSettings }) {
  const links = [
    { label: "Instagram", url: s.instagram },
    { label: "Facebook", url: s.facebook },
    { label: "YouTube", url: s.youtube },
    { label: "Vimeo", url: s.vimeo },
    ...lines(s.otherLinks).map((line) => {
      const [label, url] = line.split("|").map((v) => v.trim());
      return { label, url };
    }),
  ].filter((l) => l.label && publicHttpUrl(l.url));
  return (
    <div className="public-social">
      {links.map((l) => (
        <a
          className="text-link"
          href={l.url}
          key={`${l.label}-${l.url}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {l.label}
        </a>
      ))}
    </div>
  );
}
export function PublicFooter({ settings: s }: { settings: StudioSettings }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand">
              {s.studioName}
            </Link>
            <p style={{ marginTop: 20, maxWidth: 300 }} className="muted">
              {s.footerText}
            </p>
            {s.showSocial && <SocialLinks settings={s} />}
          </div>
          <div className="footer-links">
            <span className="eyebrow" style={{ marginBottom: 10 }}>
              Explore
            </span>
            {s.showPortfolio && <Link href="/portfolio">Our work</Link>}
            <Link href="/about">Our story</Link>
            {s.showServices && <Link href="/services">Services</Link>}
            {s.showStudio && <Link href="/studio">The studio</Link>}
            {s.showTestimonials && <Link href="/testimonials">Kind words</Link>}
          </div>
          <div className="footer-links">
            <span className="eyebrow" style={{ marginBottom: 10 }}>
              Start a conversation
            </span>
            {s.email && <a href={`mailto:${s.email}`}>{s.email}</a>}
            {s.phone && <a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a>}
            {s.address && (
              <span className="muted" style={{ whiteSpace: "pre-line" }}>
                {s.address}
              </span>
            )}
            <Link href="/contact" className="text-link" style={{ alignSelf: "flex-start" }}>
              Get in touch
            </Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {s.studioName}
          </span>
          <div className="row">
            <Link href="/privacy-policy">Privacy policy</Link>
            <Link href="/terms">Terms & conditions</Link>
            <Link href="/admin/login">Studio access</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
