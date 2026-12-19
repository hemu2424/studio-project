import Link from "next/link";
import { db } from "@/lib/prisma";
import { pageMetadata } from "@/features/seo/metadata";
import { PageIntro, ContactCta, EmptyCollection } from "@/components/shared/public-sections";
import { Photograph, VideoEmbed } from "@/components/shared/media";
import { Pagination, pageNumber } from "@/components/ui/pagination";
export async function generateMetadata() {
  return pageMetadata("/testimonials", { title: "Kind words" });
}
export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: raw } = await searchParams,
    page = pageNumber(raw);
  const [rows, total] = await Promise.all([
    db.testimonial.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
      take: 12,
      skip: (page - 1) * 12,
      include: { image: true, project: { select: { title: true, slug: true, status: true } } },
    }),
    db.testimonial.count({ where: { status: "PUBLISHED" } }),
  ]);
  return (
    <>
      <PageIntro
        eyebrow="The words that stay with us"
        title={"Their stories.\nTheir words."}
        description="Reflections from the people we’ve had the pleasure of creating with."
      />
      <section className="section container" style={{ paddingTop: 20 }}>
        {rows.length ? (
          <div className="portfolio-grid">
            {rows.map((t) => (
              <figure
                key={t.id}
                style={{ margin: 0, borderTop: "1px solid var(--line)", paddingTop: 30 }}
              >
                {t.image && <Photograph asset={t.image} />}
                <blockquote style={{ font: "1.8rem/1.5 var(--heading)", margin: "25px 0" }}>
                  “{t.text}”
                </blockquote>
                <figcaption>
                  <strong>{t.name}</strong>
                  {t.project?.status === "PUBLISHED" && (
                    <p>
                      <Link href={`/portfolio/${t.project.slug}`} className="text-link">
                        {t.project.title}
                      </Link>
                    </p>
                  )}
                </figcaption>
                {t.videoUrl && (
                  <div style={{ marginTop: 25 }}>
                    <VideoEmbed url={t.videoUrl} title={`A few words from ${t.name}`} />
                  </div>
                )}
              </figure>
            ))}
          </div>
        ) : (
          <EmptyCollection
            title="Good stories take a little time."
            text="Client reflections will appear here as they’re shared with us."
          />
        )}
        <Pagination page={page} total={total} path="/testimonials" />
      </section>
      <ContactCta />
    </>
  );
}
