import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/prisma";
import { getProject, projectInclude } from "@/features/portfolio/queries";
import { pageMetadata } from "@/features/seo/metadata";
import { PageIntro, ContactCta, ProjectGrid } from "@/components/shared/public-sections";
import { Photograph, VideoEmbed } from "@/components/shared/media";
import { Gallery } from "@/components/shared/gallery";
import { formatDate } from "@/lib/utils";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params,
    p = await getProject(slug);
  if (!p) return { title: "Project not found" };
  return pageMetadata(`/portfolio/${slug}`, {
    title: p.seoTitle || p.title,
    description: p.seoDescription || p.excerpt,
    image: p.cover?.url,
  });
}
export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params,
    project = await getProject(slug);
  if (!project) notFound();
  const ids = project.categories.map((c) => c.categoryId);
  const [related, prev, next] = await Promise.all([
    db.portfolioProject.findMany({
      where: {
        status: "PUBLISHED",
        id: { not: project.id },
        ...(ids.length ? { categories: { some: { categoryId: { in: ids } } } } : {}),
      },
      include: projectInclude,
      orderBy: { sortOrder: "asc" },
      take: 2,
    }),
    db.portfolioProject.findFirst({
      where: {
        status: "PUBLISHED",
        OR: [
          { sortOrder: { lt: project.sortOrder } },
          { sortOrder: project.sortOrder, createdAt: { gt: project.createdAt } },
          { sortOrder: project.sortOrder, createdAt: project.createdAt, id: { lt: project.id } },
        ],
      },
      select: { slug: true, title: true },
      orderBy: [{ sortOrder: "desc" }, { createdAt: "asc" }, { id: "desc" }],
    }),
    db.portfolioProject.findFirst({
      where: {
        status: "PUBLISHED",
        OR: [
          { sortOrder: { gt: project.sortOrder } },
          { sortOrder: project.sortOrder, createdAt: { lt: project.createdAt } },
          { sortOrder: project.sortOrder, createdAt: project.createdAt, id: { gt: project.id } },
        ],
      },
      select: { slug: true, title: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }, { id: "asc" }],
    }),
  ]);
  return (
    <>
      <PageIntro
        eyebrow={project.categories.map((c) => c.category.name).join(" · ") || "A studio story"}
        title={project.title}
        description={project.excerpt}
      />
      <div className="container">
        <Photograph asset={project.cover} priority sizes="100vw" className="page-cover" />
      </div>
      <section className="section container">
        <div className="detail-body">
          <dl className="detail-meta">
            {project.client && (
              <div>
                <dt>Client</dt>
                <dd>{project.client}</dd>
              </div>
            )}
            {project.location && (
              <div>
                <dt>Location</dt>
                <dd>{project.location}</dd>
              </div>
            )}
            {project.projectDate && (
              <div>
                <dt>Date</dt>
                <dd>{formatDate(project.projectDate)}</dd>
              </div>
            )}
            {project.service?.status === "PUBLISHED" && (
              <div>
                <dt>Service</dt>
                <dd>
                  <Link href={`/services/${project.service.slug}`}>{project.service.name}</Link>
                </dd>
              </div>
            )}
          </dl>
          <p className="body-large prose">{project.description}</p>
        </div>
      </section>
      {project.gallery.length > 0 && (
        <section className="container" aria-label="Project photographs">
          <Gallery images={project.gallery.map((g) => g.media)} />
        </section>
      )}
      {project.videoUrl && (
        <section className="section container">
          <VideoEmbed url={project.videoUrl} title={`${project.title} film`} />
        </section>
      )}
      <nav
        className="container row between"
        style={{ padding: "45px 0", borderBottom: "1px solid var(--line)" }}
        aria-label="Project navigation"
      >
        {prev ? (
          <Link className="text-link" href={`/portfolio/${prev.slug}`}>
            Previous: {prev.title}
          </Link>
        ) : (
          <span />
        )}
        <Link className="text-link" href="/portfolio">
          All stories
        </Link>
        {next && (
          <Link className="text-link" href={`/portfolio/${next.slug}`}>
            Next: {next.title}
          </Link>
        )}
      </nav>
      {related.length > 0 && (
        <section className="section container">
          <h2>Other stories.</h2>
          <ProjectGrid projects={related} />
        </section>
      )}
      <ContactCta />
    </>
  );
}
