import { getAuth } from "@/lib/auth";
import { clientAddress, rateLimit } from "@/lib/security/rate-limit";
export const runtime = "nodejs";
export async function GET(request: Request) {
  return getAuth().handler(request);
}
export async function POST(request: Request) {
  const path = new URL(request.url).pathname;
  if (
    path.endsWith("/sign-in/email") ||
    path.endsWith("/request-password-reset") ||
    path.endsWith("/reset-password")
  ) {
    try {
      await rateLimit(
        `auth-${path}`,
        await clientAddress(),
        path.endsWith("/sign-in/email") ? 20 : 5,
        300,
      );
    } catch {
      return Response.json(
        { message: "Too many attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": "300" } },
      );
    }
  }
  return getAuth().handler(request);
}
