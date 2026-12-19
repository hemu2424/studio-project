import Link from "next/link";
import { getSettings } from "@/features/settings/queries";
import { pageMetadata } from "@/features/seo/metadata";
import { PageIntro, ContactCta } from "@/components/shared/public-sections";
import { Photograph } from "@/components/shared/media";
import { Gallery } from "@/components/shared/gallery";
import { lines } from "@/lib/utils";
import { db } from "@/lib/prisma";
export async function generateMetadata() {
  return pageMetadata("/studio", { title: "The studio" });
}
export default async function StudioPage() {
  const s = await getSettings(),
    urls = lines(s.studioGallery);
  const gallery = urls.length
    ? await db.mediaAsset.findMany({ where: { url: { in: urls }, type: "IMAGE" } })
    : [];
  return (
    <>
      <PageIntro
        eyebrow="Room for possibility"
        title={s.studioTitle}
        description={s.studioDescription || undefined}
      />
      <div className="container">
        <Photograph
          asset={
            s.studioImageUrl
              ? { url: s.studioImageUrl, alt: "Our studio interior", width: 1600, height: 1000 }
              : null
          }
          className="page-cover"
          sizes="100vw"
          priority
        />
      </div>
      <section className="section container">
        <div className="team-grid">
          {[
            { title: "The space", text: s.facilities },
            { title: "The details", text: s.specifications },
            { title: "The equipment", text: s.equipment },
          ]
            .filter((item) => item.text)
            .map((item) => (
              <div key={item.title}>
                <p className="eyebrow">{item.title}</p>
                <ul style={{ paddingLeft: 20 }}>
                  {lines(item.text).map((line) => (
                    <li key={line} style={{ marginBottom: 14 }}>
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      </section>
      {gallery.length > 0 && (
        <section className="container" aria-label="Studio gallery">
          <Gallery
            images={urls.flatMap((url) => {
              const image = gallery.find((g) => g.url === url);
              return image ? [image] : [];
            })}
          />
        </section>
      )}
      {s.rentalEnabled && (
        <section className="section dark-section">
          <div className="container editorial-grid">
            <div>
              <p className="eyebrow">Make the space yours</p>
              <h2>Studio rental.</h2>
              <Link className="btn btn-light" href="/contact">
                Ask about availability
              </Link>
            </div>
            <p className="body-large prose">{s.rentalInformation}</p>
          </div>
        </section>
      )}
      {s.address && (
        <section className="section container">
          <p className="eyebrow">Find us</p>
          <h2>Come on over.</h2>
          <p className="body-large prose">{s.address}</p>
          {s.mapUrl && (
            <a href={s.mapUrl} target="_blank" rel="noopener noreferrer" className="text-link">
              Open location
            </a>
          )}
        </section>
      )}
      <ContactCta />
    </>
  );
}
