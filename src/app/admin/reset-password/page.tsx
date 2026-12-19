import { AuthLayout } from "@/components/layout/auth-layout";
export const dynamic = "force-dynamic";
export const metadata = { title: "Set your password", robots: { index: false, follow: false } };
export default function ResetPasswordPage() {
  return <AuthLayout mode="reset" />;
}
