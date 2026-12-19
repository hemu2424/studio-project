import { LegalPage } from "@/components/shared/legal-page";
import { pageMetadata } from "@/features/seo/metadata";
export async function generateMetadata() {
  return pageMetadata("/terms", { title: "Terms & conditions" });
}
export default function TermsPage() {
  return <LegalPage type="terms" />;
}
