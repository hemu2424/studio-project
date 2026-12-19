import { z } from "zod";
import { db } from "@/lib/prisma";
import { getSettings } from "@/features/settings/queries";
import { assertOrigin } from "@/lib/security/origin";
import { rateLimit, clientAddress } from "@/lib/security/rate-limit";
export async function POST(request: Request) {
  try {
    await assertOrigin();
    if (!(await getSettings()).analyticsEnabled) return new Response(null, { status: 204 });
    await rateLimit("analytics", await clientAddress(), 100, 60);
    const { path } = z
      .object({
        path: z
          .string()
          .max(250)
          .regex(
            /^\/(?:about|services(?:\/[a-z0-9-]+)?|portfolio(?:\/[a-z0-9-]+)?|studio|testimonials|contact|privacy-policy|terms)?$/,
          ),
      })
      .parse(await request.json());
    await db.pageView.upsert({
      where: { path },
      create: { path },
      update: { count: { increment: 1 } },
    });
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 400 });
  }
}
