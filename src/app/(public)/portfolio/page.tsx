import Link from "next/link";
import { db } from "@/lib/prisma";
import { getCategories, projectInclude } from "@/features/portfolio/queries";
import { pageMetadata } from "@/features/seo/metadata";
import {
  PageIntro,
  ProjectGrid,
  EmptyCollection,
  ContactCta,
} from "@/components/shared/public-sections";
import { Pagination, pageNumber } from "@/components/ui/pagination";
export async function generateMetadata() {
  return pageMetadata("/portfolio", {
    title: "Our work",
    description: "A collection of photography and films, each with a story of its own.",
  });
}
export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  const { category = "", page: raw } = await searchParams,
    page = pageNumber(raw);
  const where = {
    status: "PUBLISHED" as const,
    ...(category ? { categories: { some: { category: { slug: category } } } } : {}),
  };
  const [categories, projects, total] = await Promise.all([
    getCategories(),
    db.portfolioProject.findMany({
      where,
      include: projectInclude,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }, { id: "asc" }],
      skip: (page - 1) * 12,
      take: 12,
    }),
    db.portfolioProject.count({ where }),
  ]);
  return (
    <>
      <PageIntro
        eyebrow="Our work"
        title={"Stories,\nin their own light."}
        description="An unfolding collection of people, places, and the moments that matter."
      />
      <section className="container" style={{ paddingBottom: 80 }}>
        <nav
          className="category-list"
          aria-label="Portfolio categories"
          style={{ marginBottom: 45 }}
        >
          <Link className={`filter-pill ${!category ? "active" : ""}`} href="/portfolio">
            All stories
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              className={`filter-pill ${category === c.slug ? "active" : ""}`}
              href={`/portfolio?category=${c.slug}`}
            >
              {c.name}
            </Link>
          ))}
        </nav>
        {projects.length ? <ProjectGrid projects={projects} /> : <EmptyCollection />}
        <Pagination page={page} total={total} path="/portfolio" query={{ category }} />
      </section>
      <ContactCta />
    </>
  );
}
