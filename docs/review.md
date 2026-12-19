# Review handover and deferred checks

## Deliberate workflow

The user authorized implementation across phases without phase approvals, requested mutable branding through the admin panel, allowed a fresh database, and deferred testing and deployment until after review. Implementation follows those instructions. Schema generation and local migration/seed are setup work; no test result is implied.

## Review these experiences

1. Sign in at `/admin/login` with the administrator credentials supplied during setup. The first super admin has been created; its password is stored only as a hash in PostgreSQL. Review dashboard navigation and mobile behavior. Future independent installations can use `npm run admin:setup`.
2. Review Website settings: brand labels, logo/favicon, typography, colors, hero, introduction, contact details, social links, About/Studio copy, navigation visibility and legal review controls.
3. Configure the signed Cloudinary preset and credentials locally, then review image upload, alt text, metadata editing, paginated image search, gallery move controls and reference-safe deletion. Search covers the whole image library and preserves selections across result pages.
4. Add real draft categories, services, projects, team members and testimonials. Review the content forms before publishing. No sample client records are fabricated.
5. Review the public homepage, portfolio/service details, galleries, embeds, About, Studio, contact and legal pages with actual studio content.
6. Configure the email sender and Turnstile before reviewing their live behavior. Review notification/confirmation wording, failed-delivery visibility, password links and admin invitations.
7. Agree on any visual/content/functional changes. Then authorize the full testing stage.

## Checks prepared but not executed

- ESLint and strict TypeScript checks.
- Vitest validation, permissions, formatting, embed safety and escaped email tests.
- React Testing Library coverage of deletion-dialog focus, keyboard trapping, cancellation and repeated-submission prevention.
- Isolated-database integration coverage for relations, cascading, rollback, idempotent enquiries, sessions, disabled identities and editor authorization.
- Playwright desktop/mobile public navigation, overflow checks, protected routes, blocked public signup and accessible form error messages.
- Optional authenticated browser tests for draft portfolio/service creation and deletion.
- Production build, browser review, accessibility assessment, performance review and live provider checks.

Full reset/invitation email clicks, successful Turnstile contact submission, enquiry workflow browser changes and real upload/provider failure cases still need the configured review environment and explicit testing stage. The existing suite is a starting point for that review, not a claim that every roadmap behavior has been verified.

## Setup operations actually completed

- Installed application, CMS, provider and testing dependencies and refreshed the lockfile.
- Generated the Prisma 7 client.
- Generated and applied `202612090001_initial` to the local PostgreSQL database on port 5433.
- Seeded the single default settings record; no admin password or published demo content was created.
- Prepared a gitignored local environment using the existing development connection and a random session secret.
- Formatted source files with a temporary Prettier command for readable review.
- Dependency installation reported zero known vulnerabilities after patching the affected transitive `effect` dependency.
- Added licensed, locally hosted variable fonts and their OFL notices.
- Replaced Resend with Nodemailer Gmail SMTP at the user's request. Local Gmail address and TLS settings are prepared; the app password remains a private environment value. Cloudinary configuration was preserved.

The reported production build errors were fixed, and `npm run build` completed successfully, including TypeScript checking and route generation. The fixes update Sentry configuration to the installed SDK's supported exports and privacy options, preserve Prisma enum types in filters, and type the empty CMS editor record explicitly. Test suites, lint and live email verification remain deferred. A focused Cloudinary upload check subsequently passed for the supplied WebP; the temporary asset and permission record were removed. The development server was found already running on port 3000. Docker Desktop and the local PostgreSQL service were started for review. The first super-admin account was subsequently created using the explicitly supplied credentials, and the minimum admin password length was changed to 8 characters across authentication, reset forms and bootstrap validation. No plaintext admin password was saved in source files or `.env`. No remote deployment resources were created.

## Still pending by agreement

- Studio photographs, films, real content and approved legal copy.
- Cloudinary and Gmail SMTP fields are populated locally; live delivery/upload verification remains deferred. Turnstile and optional monitoring configuration remain pending.
- Test execution and fixes arising from it.
- GitHub/Vercel setup, production database, domains, DNS, monitoring activation and deployment.
