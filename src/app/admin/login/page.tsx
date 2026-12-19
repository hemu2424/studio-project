import { AuthLayout } from "@/components/layout/auth-layout";
export const dynamic = "force-dynamic";
export const metadata = { title: "Admin sign in", robots: { index: false, follow: false } };
export default function LoginPage() {
  return <AuthLayout mode="login" />;
}
