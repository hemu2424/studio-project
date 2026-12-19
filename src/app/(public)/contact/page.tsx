import { getSettings } from "@/features/settings/queries";
import { getPublishedServices } from "@/features/portfolio/queries";
import { pageMetadata } from "@/features/seo/metadata";
import { PageIntro } from "@/components/shared/public-sections";
import { ContactForm } from "@/components/forms/contact-form";
import { SocialLinks } from "@/components/layout/public-footer";
export async function generateMetadata() {
  return pageMetadata("/contact", { title: "Let’s create together" });
}
export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const [s, services, query] = await Promise.all([
    getSettings(),
    getPublishedServices(),
    searchParams,
  ]);
  const enabled =
    s.legalReviewed &&
    (process.env.NODE_ENV !== "production" ||
      Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY));
  return (
    <>
      <PageIntro
        eyebrow="Let’s create together"
        title={s.contactHeading}
        description="Big plans or a quiet idea. We’d love to hear what you’re dreaming of."
      />
      <section className="container section contact-grid" style={{ paddingTop: 20 }}>
        <div>
          <dl>
            {s.email && (
              <div className="contact-detail">
                <dt>Write to us</dt>
                <dd>
                  <a className="text-link" href={`mailto:${s.email}`}>
                    {s.email}
                  </a>
                </dd>
              </div>
            )}
            {s.phone && (
              <div className="contact-detail">
                <dt>Call the studio</dt>
                <dd>
                  <a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a>
                </dd>
              </div>
            )}
            {s.whatsapp && (
              <div className="contact-detail">
                <dt>Say hello on WhatsApp</dt>
                <dd>
                  <a
                    className="text-link"
                    href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Start a conversation
                  </a>
                </dd>
              </div>
            )}
            {s.address && (
              <div className="contact-detail">
                <dt>Find us</dt>
                <dd>{s.address}</dd>
                {s.mapUrl && (
                  <dd>
                    <a
                      className="text-link"
                      href={s.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open location
                    </a>
                  </dd>
                )}
              </div>
            )}
          </dl>
          {s.showSocial && <SocialLinks settings={s} />}
          {!s.email && !s.phone && !s.address && (
            <p className="muted">Studio contact details will appear here when configured.</p>
          )}
        </div>
        <ContactForm
          services={services.map(({ id, name }) => ({ id, name }))}
          selectedService={query.service}
          enabled={enabled}
        />
      </section>
    </>
  );
}
