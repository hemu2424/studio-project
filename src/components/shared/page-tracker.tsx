"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
export function PageTracker() {
  const path = usePathname();
  useEffect(() => {
    if (navigator.doNotTrack === "1") return;
    const controller = new AbortController();
    void fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path }),
      signal: controller.signal,
    }).catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        console.debug("Optional page count could not be recorded.");
    });
    return () => controller.abort();
  }, [path]);
  return null;
}
