import * as Sentry from "@sentry/nextjs";
import { monitoringDataCollection } from "@/config/monitoring";
if (process.env.NEXT_PUBLIC_SENTRY_DSN)
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    tracesSampleRate: 0,
    dataCollection: monitoringDataCollection,
    beforeSend(event) {
      delete event.user;
      delete event.request;
      delete event.breadcrumbs;
      return event;
    },
  });
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
