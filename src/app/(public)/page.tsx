import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getSettings, getSettingsMedia } from "@/features/settings/queries";
import { db } from "@/lib/prisma";
import { getCategories, getPublishedServices, projectInclude } from "@/features/portfolio/queries";
import { pageMetadata } from "@/features/seo/metadata";
import { ProjectGrid, ContactCta, EmptyCollection } from "@/components/shared/public-sections";
import { Photograph } from "@/components/shared/media";
import { SocialLinks } from "@/components/layout/public-footer";
import { appUrl } from "@/lib/env";
export async function generateMetadata() {
  return pageMetadata("/");
}
export default async function HomePage() {
  const [s, projects, services, testimonials, categories, brandingMedia] = await Promise.all([
    getSettings(),
    db.portfolioProject.findMany({
      where: { status: "PUBLISHED", featured: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      take: 4,
      include: projectInclude,
    }),
    getPublishedServices(),
    db.testimonial.findMany({
      where: { status: "PUBLISHED", featured: true },
      orderBy: { sortOrder: "asc" },
      take: 3,
    }),
    getCategories(),
    getSettingsMedia(),
  ]);
  const structured = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: s.studioName,
    url: appUrl(),
    ...(s.logoUrl ? { logo: s.logoUrl } : {}),
    ...(s.email ? { email: s.email } : {}),
    ...(s.phone ? { telephone: s.phone } : {}),
    ...(s.address ? { address: s.address } : {}),
    sameAs: [s.instagram, s.facebook, s.youtube, s.vimeo].filter(Boolean),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }}
      />
      <section className="hero">
        {s.heroImageUrl ? (
          <Image
            src={s.heroImageUrl}
            alt={brandingMedia.find((m) => m.url === s.heroImageUrl)?.alt || s.studioName}
            fill
            priority
            sizes="100vw"
            className="hero-image"
          />
        ) : (
          <div className="hero-fallback" />
        )}
        <div className="container">
          <div className="hero-content">
            <p className="eyebrow">{s.heroEyebrow}</p>
            <h1>{s.heroTitle}</h1>
            <p>{s.heroDescription}</p>
            <div className="row" style={{ marginTop: 35 }}>
              <Link href="/portfolio" className="btn btn-light">
                Explore our work
              </Link>
              <Link href="/contact" className="text-link">
                Begin your story
              </Link>
            </div>
          </div>
          <div className="hero-bottom container">
            <span>{s.tagline}</span>
            <span>Made with intention. Remembered forever.</span>
          </div>
        </div>
      </section>
      {s.showPortfolio && (
        <section className="section container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">A few stories, thoughtfully told</p>
              <h2>Selected work.</h2>
            </div>
            <Link href="/portfolio" className="text-link">
              View the collection
            </Link>
          </div>
          {categories.length > 0 && (
            <div className="category-list" style={{ marginBottom: 35 }}>
              {categories.slice(0, 8).map((c) => (
                <Link className="filter-pill" key={c.id} href={`/portfolio?category=${c.slug}`}>
                  {c.name}
                </Link>
              ))}
            </div>
          )}
          {projects.length ? <ProjectGrid projects={projects} /> : <EmptyCollection />}
        </section>
      )}
      <section
        className="section"
        style={{ borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}
      >
        <div className="container editorial-grid">
          <Photograph asset={brandingMedia.find((m) => m.url === s.homeIntroImageUrl) || null} />
          <div>
            <p className="eyebrow">The people behind the lens</p>
            <h2>{s.homeIntroTitle}</h2>
            <p className="body-large prose muted">{s.homeIntro}</p>
            <Link href="/about" className="text-link">
              Get to know us
            </Link>
          </div>
        </div>
      </section>
      {s.showServices && (
        <section className="section container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Different stories. The same care.</p>
              <h2>What we create.</h2>
            </div>
            <Link href="/services" className="text-link">
              Explore our services
            </Link>
          </div>
          {services.length ? (
            <div className="services-list">
              {services.slice(0, 6).map((service) => (
                <Link href={`/services/${service.slug}`} className="service-row" key={service.id}>
                  <h3>{service.name}</h3>
                  <p>{service.excerpt}</p>
                  <Plus size={22} strokeWidth={1} />
                </Link>
              ))}
            </div>
          ) : (
            <EmptyCollection
              title="Something made for you."
              text="Our service collection is being prepared. Share your plans and we’ll explore the possibilities together."
            />
          )}
        </section>
      )}
      {s.showTestimonials && testimonials.length > 0 && (
        <section className="section dark-section">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="eyebrow">The words that stay with us</p>
                <h2>Kind words.</h2>
              </div>
              <Link href="/testimonials" className="text-link">
                More stories
              </Link>
            </div>
            <div className="quote-grid">
              {testimonials.map((t) => (
                <figure className="quote" key={t.id}>
                  <blockquote>“{t.text}”</blockquote>
                  <figcaption>{t.name}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}
      {s.showSocial && s.instagram && (
        <section className="section container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">The moments in between</p>
              <h2>A little closer.</h2>
            </div>
            <SocialLinks settings={s} />
          </div>
          <p className="body-large muted">
            Follow along for new work, behind the scenes, and the everyday details that inspire us.
          </p>
        </section>
      )}
      <ContactCta heading={s.contactHeading} />
    </>
  );
}
