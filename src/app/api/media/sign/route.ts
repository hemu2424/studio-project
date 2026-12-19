import { randomUUID } from "node:crypto";
import { z } from "zod";
import { currentAdmin } from "@/features/auth/guards";
import { canManage } from "@/lib/security/permissions";
import { cloud } from "@/lib/cloudinary";
import { db } from "@/lib/prisma";
import { assertOrigin } from "@/lib/security/origin";
import { rateLimit } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const user = await currentAdmin();
  if (!user || !canManage(user.role, "media"))
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await assertOrigin();
    await rateLimit("upload", user.id, 60, 3600);
    const { type, size } = z
      .object({
        type: z.enum(["IMAGE", "VIDEO"]),
        size: z
          .number()
          .positive()
          .max(100 * 1024 * 1024),
      })
      .parse(await request.json());
    if (type === "IMAGE" && size > 20 * 1024 * 1024)
      return Response.json({ error: "Images must be under 20 MB." }, { status: 400 });
    const preset = process.env.CLOUDINARY_UPLOAD_PRESET;
    if (!preset)
      return Response.json(
        { error: "Configure a signed Cloudinary upload preset first. See docs/integrations.md." },
        { status: 503 },
      );
    const provider = cloud();
    const presetResponse: unknown = await provider.api.upload_preset(preset);
    const parsed = z
      .object({
        unsigned: z.boolean(),
        settings: z.object({
          allowed_formats: z.union([z.string(), z.array(z.string())]),
        }),
      })
      .safeParse(presetResponse);
    const allowed = ["jpg", "jpeg", "png", "webp", "avif", "mp4", "mov", "webm"];
    const formats = parsed.success
      ? typeof parsed.data.settings.allowed_formats === "string"
        ? parsed.data.settings.allowed_formats.split(",")
        : parsed.data.settings.allowed_formats
      : [];
    if (
      !parsed.success ||
      parsed.data.unsigned ||
      !formats.length ||
      !formats.every((f) => allowed.includes(f.trim()))
    )
      return Response.json(
        {
          error:
            "The Cloudinary preset must use signed uploads and restrict allowed formats to supported images and videos.",
        },
        { status: 503 },
      );
    const publicId = `studio/${randomUUID()}`;
    const timestamp = Math.floor(Date.now() / 1000);
    const params = { timestamp, public_id: publicId, upload_preset: preset, overwrite: false };
    const signature = provider.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET!);
    await db.uploadIntent.create({
      data: { publicId, userId: user.id, type, expiresAt: new Date(Date.now() + 15 * 60000) },
    });
    return Response.json({
      ...params,
      signature,
      apiKey: process.env.CLOUDINARY_API_KEY,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      resourceType: type === "IMAGE" ? "image" : "video",
    });
  } catch (error) {
    const providerError = z.object({ http_code: z.number() }).safeParse(error);
    const providerStatus = providerError.success ? providerError.data.http_code : undefined;
    console.error("Upload signature could not be created", { providerStatus });
    if (error instanceof Error && error.message.startsWith("Too many attempts")) {
      return Response.json({ error: error.message }, { status: 429 });
    }
    if (providerStatus === 404) {
      return Response.json(
        {
          error:
            "The configured Cloudinary upload preset was not found. Check CLOUDINARY_UPLOAD_PRESET.",
        },
        { status: 503 },
      );
    }
    if (providerStatus === 401 || providerStatus === 403) {
      return Response.json(
        {
          error:
            "Cloudinary could not authorize this upload. Check the server Cloudinary credentials.",
        },
        { status: 503 },
      );
    }
    return Response.json(
      { error: "Cannot prepare upload. Check storage configuration or try later." },
      { status: 400 },
    );
  }
}
