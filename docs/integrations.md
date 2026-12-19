# Integrations and environment configuration

Set credentials only in the gitignored local `.env` or in your deployment provider’s secure environment editor. Do not send credentials in chat, store them in CMS content or commit them. No external credentials were needed to write the integration code. Live connections remain pending your configuration.

## Required application configuration

| Variable                                                        | Purpose                                                                                                  |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| DATABASE_URL                                                    | Application PostgreSQL connection; use a provider connection pool for serverless hosting                 |
| APP_URL                                                         | Exact public origin, including local port or deployment hostname; used for auth, CSRF and canonical URLs |
| BETTER_AUTH_SECRET                                              | At least 32 random characters, unique to the environment                                                 |
| POSTGRES_USER / POSTGRES_PASSWORD / POSTGRES_DB / POSTGRES_PORT | Local Docker only; the supplied Compose file binds PostgreSQL to localhost                               |

Use a separate environment and database for development, preview and production. The local `.env` was prepared against the previously configured development container. Changing a Docker environment password does not change the password inside an existing PostgreSQL volume. See [database operations](database.md).

## Cloudinary

Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, and `CLOUDINARY_UPLOAD_PRESET` on the server. The signing endpoint returns only a short-lived signature, public API key and public cloud name. No privileged secret reaches the browser.

Create a **signed** upload preset. Restrict allowed formats to `jpg,jpeg,png,webp,avif,mp4,mov,webm`, and prevent filename/folder transformations that would override the explicit `studio/<uuid>` public ID. Unsigned presets are rejected. Do not add SVG, raw files or other formats. The application checks the preset before issuing permission. Cloudinary presets do not support a `max_file_size` setting; file sizes are checked before signing and verified against authenticated provider metadata after upload. Account-level upload limits also apply. Use a dedicated Cloudinary environment per client.

The server caps verified images at 20 MiB and verified video at 100 MiB and 120 seconds. It creates an expiring upload intent for a server-generated public ID. Files go directly from the browser to Cloudinary. Finalization retrieves the asset via Cloudinary’s authenticated API and validates actual size, dimensions, format and type. Failed/abandoned uploads are cleaned by the maintenance command after expiry plus a safety window. Keep upload-rate limits and provider quotas appropriate to the deployment.

Long films use privacy-enhanced YouTube or Vimeo iframe URLs validated by the application. Uploads are only for short films. Alt text is required when registering images. Real artwork must be supplied by the studio; no external stock work is claimed as the studio’s own.

## Gmail SMTP

Email uses Nodemailer with Gmail SMTP. Set these server-only values in `.env`:

```dotenv
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-address@gmail.com
SMTP_PASSWORD=your-google-app-password
EMAIL_FROM=
CONTACT_NOTIFICATION_EMAIL=
```

Enable 2-Step Verification and create a Google app password for this website. `SMTP_PASSWORD` is that app password. Spaces in a copied Gmail app password are removed before authentication. `EMAIL_FROM` defaults to `SMTP_USER`; for Gmail, the sender must match the authenticated address. The studio notification inbox defaults to `SMTP_USER` too, and can be overridden with `CONTACT_NOTIFICATION_EMAIL`. The public contact email remains separately editable in Website settings. Restart the development server after editing `.env`.

Port 465 uses implicit TLS. Port 587 is also supported when `SMTP_SECURE=false`; STARTTLS remains required. TLS certificate validation stays enabled, and SMTP logs do not include credentials. Notification and confirmation records are stored in the same transaction as the enquiry, then delivered after the response. Failed delivery never rolls back the enquiry. Password-reset messages and invitations use the same provider and outbox. Retry failures in Admin users or `npm run maintenance`. SMTP retries are processed sequentially to avoid flooding a personal mailbox. Changing provider requires another implementation of `EmailProvider`, not a rewrite of enquiry business logic.

An outbox row is locked while sending, preventing concurrent workers from sending the same queued message. Each delivery has a stable Message-ID. SMTP does not provide exactly-once delivery: if Gmail accepts a message but the connection or database commit fails afterward, retrying can send a duplicate. Review ambiguous failures before retrying. Password reset URLs contain secrets and the outbox should be treated as confidential. Maintenance removes old delivery payloads. Expired reset links should be requested again rather than reused. Gmail applies its account sending limits; failed deliveries remain visible for retry rather than being discarded.

Setup references: [Google app passwords](https://support.google.com/accounts/answer/185833), [Nodemailer SMTP configuration](https://nodemailer.com/smtp).

## Cloudflare Turnstile

Set private `TURNSTILE_SECRET_KEY` and public `NEXT_PUBLIC_TURNSTILE_SITE_KEY` from the same widget. Allow the intended local/preview/production hostnames. The contact widget uses action `enquiry`; server verification checks success, hostname and action. Without valid Turnstile configuration, production enquiry submission is unavailable. In development without credentials, origin validation, a honeypot and database rate limits remain active. Live spam protection still needs review with your account.

## Monitoring

Set `NEXT_PUBLIC_SENTRY_DSN` to enable browser/server error reporting. For source-map upload, also configure `SENTRY_AUTH_TOKEN`, `SENTRY_ORG` and `SENTRY_PROJECT` in deployment settings. Error events strip request, user and breadcrumb data; review your Sentry project retention and access policies. Session replay and tracing are disabled by default.

## Optional analytics

Website settings can enable first-party aggregate page counts. No cookies or persistent visitor IDs are used. The tracker respects the browser’s Do Not Track signal. Review the actual privacy wording and requirements for each client before enabling it. Counts can include bots and are not a unique visitor metric.
