import { AuthLayout } from "@/components/layout/auth-layout";
export const dynamic = "force-dynamic";
export const metadata = { title: "Reset your password", robots: { index: false, follow: false } };
export default function ForgotPasswordPage() {
  return <AuthLayout mode="forgot" />;
}
