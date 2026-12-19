import { db } from "@/lib/prisma";
import { getSettings } from "@/features/settings/queries";
import { pageMetadata } from "@/features/seo/metadata";
import { PageIntro, ContactCta } from "@/components/shared/public-sections";
import { Photograph } from "@/components/shared/media";
import { lines, publicHttpUrl } from "@/lib/utils";
export async function generateMetadata() {
  return pageMetadata("/about", { title: "Our story" });
}
export default async function AboutPage() {
  const [s, team] = await Promise.all([
    getSettings(),
    db.teamMember.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { sortOrder: "asc" },
      include: { image: true },
    }),
  ]);
  return (
    <>
      <PageIntro
        eyebrow="The people behind the lens"
        title={s.aboutTitle}
        description={s.aboutIntro || undefined}
      />
      <div className="container">
        <Photograph
          asset={
            s.aboutImageUrl
              ? {
                  url: s.aboutImageUrl,
                  alt: "Behind the scenes at the studio",
                  width: 1600,
                  height: 1000,
                }
              : null
          }
          sizes="100vw"
          priority
          className="page-cover"
        />
      </div>
      {s.story && (
        <section className="section container editorial-grid" style={{ alignItems: "start" }}>
          <div>
            <p className="eyebrow">Our story</p>
            <h2>
              A shared love
              <br />
              of looking closer.
            </h2>
          </div>
          <p className="body-large prose">{s.story}</p>
        </section>
      )}
      {s.philosophy && (
        <section className="section dark-section">
          <div className="container">
            <p className="eyebrow">Our philosophy</p>
            <h2 style={{ maxWidth: 1000, lineHeight: 1.3, whiteSpace: "pre-line" }}>
              {s.philosophy}
            </h2>
          </div>
        </section>
      )}
      {(s.mission || s.vision) && (
        <section className="section container editorial-grid" style={{ alignItems: "start" }}>
          {s.mission && (
            <div>
              <p className="eyebrow">Our mission</p>
              <p className="body-large prose">{s.mission}</p>
            </div>
          )}
          {s.vision && (
            <div>
              <p className="eyebrow">Our vision</p>
              <p className="body-large prose">{s.vision}</p>
            </div>
          )}
        </section>
      )}
      {s.achievements && (
        <section className="section container">
          <h2>Along the way.</h2>
          <ul className="body-large">
            {lines(s.achievements).map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </section>
      )}
      {s.showTeam && team.length > 0 && (
        <section className="section container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">A collective point of view</p>
              <h2>Meet the team.</h2>
            </div>
          </div>
          <div className="team-grid">
            {team.map((t) => (
              <article key={t.id}>
                <Photograph asset={t.image} />
                <h3>{t.name}</h3>
                <p className="eyebrow muted">{t.designation}</p>
                <p className="prose muted">{t.bio}</p>
                {typeof t.socialLinks === "string" && (
                  <div className="row">
                    {lines(t.socialLinks).map((line) => {
                      const [label, url] = line.split("|").map((v) => v.trim());
                      return publicHttpUrl(url) ? (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-link"
                          key={line}
                        >
                          {label}
                        </a>
                      ) : null;
                    })}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
      <ContactCta heading={s.contactHeading} />
    </>
  );
}
