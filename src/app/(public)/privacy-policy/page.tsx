import { LegalPage } from "@/components/shared/legal-page";
import { pageMetadata } from "@/features/seo/metadata";
export async function generateMetadata() {
  return pageMetadata("/privacy-policy", { title: "Privacy policy" });
}
export default function PrivacyPage() {
  return <LegalPage type="privacy" />;
}
