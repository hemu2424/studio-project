import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalDb = globalThis as unknown as { studioPrisma?: PrismaClient };
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required. Configure the server environment before starting.");
}
export const db =
  globalDb.studioPrisma ??
  new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, max: 5 }),
    log: ["error"],
  });
if (process.env.NODE_ENV !== "production") globalDb.studioPrisma = db;
