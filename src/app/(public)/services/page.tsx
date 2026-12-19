import Link from "next/link";
import { getPublishedServices } from "@/features/portfolio/queries";
import { pageMetadata } from "@/features/seo/metadata";
import { PageIntro, EmptyCollection, ContactCta } from "@/components/shared/public-sections";
import { Photograph } from "@/components/shared/media";
export async function generateMetadata() {
  return pageMetadata("/services", { title: "Our services" });
}
export default async function ServicesPage() {
  const services = await getPublishedServices();
  return (
    <>
      <PageIntro
        eyebrow="What we create"
        title={"Your vision.\nOur way of seeing."}
        description="Considered photography and filmmaking, shaped around your story."
      />
      <section className="container" style={{ paddingBottom: 80 }}>
        {services.length ? (
          <div className="portfolio-grid">
            {services.map((s) => (
              <Link href={`/services/${s.slug}`} className="project-card" key={s.id}>
                <Photograph asset={s.cover} />
                <h3>{s.name}</h3>
                <p className="muted">{s.excerpt}</p>
                <span className="text-link" style={{ marginTop: 18 }}>
                  Discover the service
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyCollection
            title="Let’s create something personal."
            text="Our service collection is being prepared. Tell us what you have in mind."
          />
        )}
      </section>
      <ContactCta />
    </>
  );
}
