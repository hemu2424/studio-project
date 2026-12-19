import "dotenv/config";
import { db } from "../src/lib/prisma";
import { defaultSettings } from "../src/features/settings/schema";
import { bootstrapAdmin } from "../scripts/lib/bootstrap-admin";

async function seed() {
  await db.siteSettings.upsert({
    where: { id: "default" },
    create: { id: "default", data: defaultSettings },
    update: {},
  });
  if (process.env.SEED_ADMIN_PASSWORD) {
    await bootstrapAdmin({
      email: process.env.SEED_ADMIN_EMAIL,
      name: process.env.SEED_ADMIN_NAME,
      password: process.env.SEED_ADMIN_PASSWORD,
    });
  }
  console.info(
    "Safe seed complete. Existing settings and content were preserved. No sample content was published.",
  );
}
seed()
  .catch(() => {
    console.error(
      "Seed failed. Check database configuration and required admin values. No credentials are logged.",
    );
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
