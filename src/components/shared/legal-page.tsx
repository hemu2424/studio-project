import Link from "next/link";
import { getSettings } from "@/features/settings/queries";
import { PageIntro } from "./public-sections";
export async function LegalPage({ type }: { type: "privacy" | "terms" }) {
  const s = await getSettings(),
    content = type === "privacy" ? s.privacyContent : s.termsContent;
  return (
    <>
      <PageIntro
        eyebrow="The details"
        title={type === "privacy" ? "Privacy policy" : "Terms & conditions"}
      />
      <section className="container legal-content">
        {s.legalReviewed && content ? (
          <p className="body-large">{content}</p>
        ) : (
          <div className="notice">
            <p>
              This page is awaiting the studio’s legal review. Approved information will be
              published here when ready.
            </p>
            <Link className="text-link" href="/contact">
              Contact the studio
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
