# Photography & Film Studio Platform

A reusable, independent-deployment Next.js application with a cinematic public website and a database-backed admin CMS. Each client receives a separate database, media configuration, credentials and deployment. There is no customer registration and no multi-tenant architecture.

**Review status:** the production build, including TypeScript checking and route generation, passed after the reported build errors were fixed. Test suites, ESLint, browser checks and deployment remain deferred for review. This is not a claim of production readiness. A focused Cloudinary signed-image upload check passed; live email and the broader integration review remain pending.

## Local setup

Use Node.js 24 and npm 11. The existing Windows PostgreSQL container is mapped to localhost port **5433**. A gitignored `.env` was prepared for that existing container; secret values are not printed or committed. For a new installation:

```powershell
Copy-Item .env.example .env
# Edit .env with your own local database password, application URL and random auth secret.
docker compose up -d
npm ci
npm run db:generate
npm run db:deploy
npm run db:seed
npm run admin:setup
npm run dev
```

For the existing installation, run `npm run admin:setup` in an interactive terminal to choose the first administrator’s hidden password. If `SEED_ADMIN_NAME` and `SEED_ADMIN_EMAIL` are configured, setup uses them; otherwise it prompts for them. This command refuses to overwrite an existing super admin. Open `http://localhost:3000/admin/login`. There is no default password. Alternatively, supply all `SEED_ADMIN_*` environment variables including the password and run `npm run db:seed`, then remove the bootstrap password from your environment. Name and email alone do not trigger account creation during seeding.

Prisma commands explicitly select `prisma.config.ts`, because the installed Prisma 7 release also supports a versioned config filename. The Prisma client is generated into `src/generated/prisma` and is not tracked. Generation and migration are setup operations, separate from the deferred test suite.

## First studio configuration

1. Open **Website settings** and set the studio name, tagline, logos, favicon, colors and typography.
2. Configure Cloudinary as described in [integrations](docs/integrations.md), then upload real photographs in **Media library**. Include descriptive alt text.
3. Choose the homepage hero and introduction images. Write your About, Studio, contact and footer content. Navigation and homepage sections have visibility controls.
4. Add portfolio categories, services and projects. New content starts as a draft. Publishing a project or service requires a cover image. Galleries use existing library assets and preserve selection order.
5. Enter client-reviewed privacy and terms copy, then mark legal review complete. The contact form remains unavailable until legal review is complete.
6. Configure Gmail SMTP and Turnstile. Set your Gmail address in `SMTP_USER` and Google app password in `SMTP_PASSWORD`. Add email recipients in server environment variables, not public content settings.
7. Configure SEO defaults and page metadata. Search indexing is disabled by default. Enable it only on the approved production deployment.
8. Invite editors or super admins under **Admin users**. No public signup exists.

Studio labels, logos and all listed branding fields remain editable after setup. No fabricated testimonials, staff profiles or client portfolio records are seeded.

## What is implemented

- Public home, About, service listing/detail, portfolio listing/detail, Studio, testimonials, contact and configurable legal pages.
- Responsive public and admin navigation, reusable editorial layouts, gallery lightboxes, reduced-motion support, labels, keyboard controls, loading/empty/error states and CMS notifications.
- Protected dashboard with real counts, recent enquiries/activity and content creation shortcuts.
- CRUD for projects, categories, services, testimonials and team members; publication state, search, filtering, pagination and manual ordering.
- Signed direct-to-Cloudinary uploads, server-side asset verification, searchable media, editable metadata, reusable media selection and reference-aware deletion.
- Database-backed enquiry storage, status changes, internal notes, history and contact actions.
- Better Auth credential login, logout, expiring server sessions, password reset, invitation setup, session revocation and editor/super-admin permissions.
- Nodemailer SMTP abstraction, escaped HTML templates, transactional outbox, concurrent-delivery locking, stable message IDs and retry tools.
- Metadata, canonical URLs, Open Graph, robots, sitemap, structured data and optional first-party page counting.
- Optional Sentry error reporting with request, user and breadcrumb data removed.
- Locally hosted variable fonts with included OFL licenses and `next/font` loading.
- Prisma migrations, safe seed/bootstrap, Docker configuration, maintenance commands, test suites and GitHub Actions quality workflow.

## Commands for the later testing stage

Do not interpret the presence of tests as evidence that they pass. When you approve testing:

```powershell
npm run lint
npm run typecheck
npm test
# Create a separate disposable database and migrate it before integration tests.
$env:TEST_DATABASE_URL = 'postgresql://USER:PASSWORD@localhost:5433/studio_integration'
# Apply migrations to TEST_DATABASE_URL using DATABASE_URL in a separate terminal/session.
npm run test:integration
npm run build
npx playwright install chromium
npm run test:e2e
```

Integration tests refuse to run without a separate `TEST_DATABASE_URL`. Authenticated browser flows require `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD` for an isolated review database; otherwise those flows are explicitly skipped. Keep production credentials out of tests. CI creates separate application and integration databases and never deploys the app.

## Documentation

- [Architecture and schema](docs/architecture.md)
- [External integrations and environment configuration](docs/integrations.md)
- [Database and migration operations](docs/database.md)
- [Deployment and recovery](docs/deployment.md)
- [Review and deferred verification](docs/review.md)

The `effect` dependency of `@prisma/config` is overridden to the compatible patched 3.22.1 release. The installation reported zero known dependency vulnerabilities after the override. Keep Prisma, Next.js and authentication dependencies reviewed and updated together. Do not use `npm audit fix --force` to downgrade Prisma or make unreviewed major changes.
