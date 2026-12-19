import { notFound } from "next/navigation";
import Link from "next/link";
import { Check } from "lucide-react";
import { db } from "@/lib/prisma";
import { getService, projectInclude } from "@/features/portfolio/queries";
import { pageMetadata } from "@/features/seo/metadata";
import { PageIntro, ContactCta, ProjectGrid } from "@/components/shared/public-sections";
import { Photograph } from "@/components/shared/media";
import { Gallery } from "@/components/shared/gallery";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params,
    s = await getService(slug);
  if (!s) return { title: "Service not found" };
  return pageMetadata(`/services/${slug}`, {
    title: s.seoTitle || s.name,
    description: s.seoDescription || s.excerpt,
    image: s.cover?.url,
  });
}
export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params,
    service = await getService(slug);
  if (!service) notFound();
  const projects = await db.portfolioProject.findMany({
    where: { serviceId: service.id, status: "PUBLISHED" },
    include: projectInclude,
    orderBy: { sortOrder: "asc" },
    take: 4,
  });
  return (
    <>
      <PageIntro eyebrow="Created with care" title={service.name} description={service.excerpt} />
      <div className="container">
        <Photograph asset={service.cover} priority sizes="100vw" className="page-cover" />
      </div>
      <section className="section container editorial-grid" style={{ alignItems: "start" }}>
        <div>
          <p className="eyebrow">A considered approach</p>
          <h2>
            Made around
            <br />
            your story.
          </h2>
          <Link className="btn" href={`/contact?service=${service.id}`}>
            Enquire about {service.name.toLowerCase()}
          </Link>
        </div>
        <p className="body-large prose">{service.description}</p>
      </section>
      {service.features.length > 0 && (
        <section className="section dark-section">
          <div className="container editorial-grid">
            <h2>
              Every detail,
              <br />
              considered.
            </h2>
            <div>
              <p className="eyebrow">What’s included</p>
              {service.features.map((feature) => (
                <div
                  className="row"
                  key={feature}
                  style={{ padding: "18px 0", borderBottom: "1px solid #fff3" }}
                >
                  <Check size={18} />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      {service.process.length > 0 && (
        <section className="section container">
          <p className="eyebrow">From first conversation to final frame</p>
          <h2>The way we work.</h2>
          <div className="team-grid" style={{ marginTop: 40 }}>
            {service.process.map((step) => (
              <div key={step} style={{ borderTop: "1px solid var(--line)", paddingTop: 25 }}>
                <p className="body-large">{step}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      {service.gallery.length > 0 && (
        <section className="container" aria-label="Service gallery">
          <Gallery images={service.gallery.map((g) => g.media)} />
        </section>
      )}
      {projects.length > 0 && (
        <section className="section container">
          <h2>Stories in this collection.</h2>
          <ProjectGrid projects={projects} />
        </section>
      )}
      <ContactCta />
    </>
  );
}
