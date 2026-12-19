import Link from "next/link";
import { Photograph, type ImageAsset } from "./media";
import { Reveal } from "./reveal";
export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="page-intro container">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 style={{ whiteSpace: "pre-line" }}>{title}</h1>
      {description && <p className="body-large">{description}</p>}
    </section>
  );
}
export function ContactCta({ heading }: { heading?: string }) {
  return (
    <section className="contact-cta">
      <p className="eyebrow">Let’s make something meaningful</p>
      <h2>{heading || "Every story starts\nwith a conversation."}</h2>
      <Link className="btn" href="/contact">
        Tell us your story
      </Link>
    </section>
  );
}
export type ProjectCardData = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  cover: ImageAsset | null;
  categories?: { category: { name: string } }[];
};
export function ProjectGrid({ projects }: { projects: ProjectCardData[] }) {
  return (
    <div className="portfolio-grid">
      {projects.map((p) => (
        <Reveal key={p.id}>
          <Link className="project-card" href={`/portfolio/${p.slug}`}>
            <Photograph asset={p.cover} />
            <div className="row between" style={{ marginTop: 15 }}>
              <p className="eyebrow muted">
                {p.categories?.map((c) => c.category.name).join(" · ") || "Photography & film"}
              </p>
            </div>
            <h3>{p.title}</h3>
            {p.excerpt && <p className="muted">{p.excerpt}</p>}
          </Link>
        </Reveal>
      ))}
    </div>
  );
}
export function EmptyCollection({
  title = "New stories are taking shape.",
  text = "A collection is being prepared. Come back soon, or get in touch to tell us about your plans.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      <p style={{ margin: "0 auto 22px" }}>{text}</p>
      <Link href="/contact" className="text-link">
        Start a conversation
      </Link>
    </div>
  );
}
