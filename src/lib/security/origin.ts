import "server-only";
import { headers } from "next/headers";
import { appUrl } from "@/lib/env";

export async function assertOrigin() {
  const origin = (await headers()).get("origin");
  if (!origin || origin !== new URL(appUrl()).origin)
    throw new Error("This request could not be verified. Refresh and try again.");
}
