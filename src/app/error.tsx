"use client";
import Link from "next/link";
import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_SENTRY_DSN) Sentry.captureException(error);
  }, [error]);
  return (
    <main id="main-content" className="container section">
      <p className="eyebrow">An unexpected pause</p>
      <h1>
        Let’s try
        <br />
        that again.
      </h1>
      <p>The page couldn’t load. Please try again in a moment.</p>
      <div className="row">
        <button className="btn" onClick={reset}>
          Try again
        </button>
        <Link className="text-link" href="/">
          Return home
        </Link>
      </div>
    </main>
  );
}
