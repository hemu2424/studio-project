import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";
import { db } from "../src/lib/prisma";
import { deliverEmail } from "../src/lib/email";
async function main() {
  const now = new Date();
  await db.$transaction([
    db.rateLimit.deleteMany({ where: { expiresAt: { lt: now } } }),
    db.authRateLimit.deleteMany({ where: { lastRequest: { lt: BigInt(Date.now() - 86400000) } } }),
    db.session.deleteMany({ where: { expiresAt: { lt: now } } }),
    db.verification.deleteMany({ where: { expiresAt: { lt: now } } }),
  ]);
  const pending = await db.emailDelivery.findMany({
    where: {
      sentAt: null,
      attempts: { lt: 5 },
      createdAt: { gt: new Date(Date.now() - 7 * 86400000) },
    },
    orderBy: { createdAt: "asc" },
    take: 50,
    select: { id: true },
  });
  let delivered = 0;
  for (const email of pending) if (await deliverEmail(email.id)) delivered++;
  let removed = 0;
  if (process.env.CLOUDINARY_API_SECRET) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    const expired = await db.uploadIntent.findMany({
      where: { expiresAt: { lt: new Date(Date.now() - 3600000) } },
      take: 50,
    });
    for (const intent of expired) {
      if (
        !(await db.mediaAsset.findUnique({
          where: { publicId: intent.publicId },
          select: { id: true },
        }))
      )
        await cloudinary.uploader.destroy(intent.publicId, {
          resource_type: intent.type === "VIDEO" ? "video" : "image",
        });
      await db.uploadIntent.delete({ where: { publicId: intent.publicId } });
    }
    for (const job of await db.mediaDeletion.findMany({ take: 50 })) {
      await cloudinary.uploader.destroy(job.publicId, {
        resource_type: job.type === "VIDEO" ? "video" : "image",
        invalidate: true,
      });
      await db.mediaDeletion.delete({ where: { id: job.id } });
      removed++;
    }
  }
  // Delivery payloads contain enquiry data or password links. Discard after their operational window.
  await db.emailDelivery.deleteMany({
    where: {
      OR: [
        { sentAt: { lt: new Date(Date.now() - 7 * 86400000) } },
        { sentAt: null, createdAt: { lt: new Date(Date.now() - 30 * 86400000) } },
      ],
    },
  });
  console.info(
    `Maintenance complete: ${delivered} emails delivered, ${removed} storage deletions processed.`,
  );
}
main()
  .catch(() => {
    console.error(
      "Maintenance failed. Check provider configuration and retry; no credentials are logged.",
    );
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
