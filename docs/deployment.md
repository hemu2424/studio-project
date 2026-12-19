# Deployment, monitoring and recovery

Deployment is intentionally deferred until project review, testing and requested changes are complete. No GitHub repository, Vercel project, domain or production resource has been created or modified.

## Release preparation

1. Review the full application and run the deferred checks documented in the README. Fix failures before release. Exercise real Cloudinary, Gmail SMTP, Turnstile and Sentry configuration in a separate preview environment.
2. Initialize Git, choose a private or public repository deliberately, confirm `.env` and generated artifacts are excluded, and push the reviewed source to the selected GitHub repository.
3. Enable the included GitHub Actions quality workflow and require it for merging. It installs from the lockfile, lints, type-checks, runs unit/integration tests, builds, and runs public browser tests. Configure isolated admin browser credentials if full authenticated browser coverage is required. CI does not deploy.
4. Connect the repository to Vercel using its GitHub integration. Use the Next.js framework preset, Node 24, install command `npm ci`, build command `npm run build`.
5. Provision PostgreSQL for the client. Keep development, preview and production data separate. Use TLS and provider-recommended pooling. Set all required private environment variables through Vercel’s secure settings. Give every environment its own auth secret and external-service configuration.
6. Set `APP_URL` to the exact deployment origin for each environment; authentication origins and enquiry origin checks reject mismatches. Never share production authentication cookies or credentials with preview deployments. Add preview hostnames to Turnstile when needed.
7. Apply committed production migrations in a controlled release shell with the direct database connection, then restore pooled runtime configuration. Do not run migrations implicitly in every parallel preview/build job.
8. Run safe seed/bootstrap once through an authorized terminal. Remove bootstrap password variables immediately afterward. Invite future team members through the CMS.
9. Configure the studio in settings. Supply real imagery, approve legal copy and verify form delivery. Keep previews out of search indexes. Enable production indexing only when content and domain are ready.
10. Add the custom domain in Vercel and configure Cloudflare DNS using the exact records Vercel provides. Review proxy/TLS behavior, use HTTPS, confirm email authentication records, and avoid hardcoded provider IP addresses.

## External configuration to review

- Cloudinary signed preset, size/format restrictions, quotas and client-specific environment.
- Gmail SMTP credentials, a Google app password, matching sender and notification inbox.
- Turnstile hostname/action validation and failure behavior.
- Sentry project, secure source-map uploads, event filtering and access controls.
- Database backups, restoration credentials, maintenance scheduling and alert ownership.
- Search console ownership, canonical domain, sitemap and robots behavior.

Vercel’s Git integration is the single deployment path. Do not add a second GitHub Actions deployment job. Roll back an application release through Vercel when compatible; never assume rolling back application code reverses a database migration. Prefer forward-compatible additive migrations and explicit backfill plans.

## Backups and recovery

Use managed database backups and point-in-time recovery where available. Define an acceptable recovery point and recovery time with the client. Encrypt backups and restrict access. Periodically rehearse restoring into an isolated database, confirm migrations and application compatibility, and document the observed restoration time. A backup that has never been restored has not been verified.

Keep Cloudinary asset recovery policies and provider retention in mind; deleting a database record or remote file may require separate recovery. For high-value client work, the studio must retain original media independently of the website delivery service.

During an incident, rotate exposed credentials, revoke affected admin sessions, preserve audit evidence, restore into an isolated environment first, and communicate through the client’s established incident process. Do not reset or overwrite production data as a troubleshooting shortcut.

## Known limits before release

No performance, accessibility, security, browser, type, lint, or build results are claimed yet. Legal copy, real media and service credentials remain client responsibilities. The current CSP allows inline framework scripts; test and optionally introduce nonces during security review. Additional trusted-proxy handling is needed if hosting outside Vercel. Maintenance must be scheduled by the operator. Image pickers search the full library in pages of 24, retain older selections, and provide explicit gallery ordering controls. Category/project relation menus load up to 500 options and service menus up to 100; add remote relation search if those collections outgrow the bounds.
