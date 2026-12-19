# Database and migration operations

## Local development

The current Docker service uses PostgreSQL 17 with a named volume and a localhost-only port mapping. Application access is through port 5433. The application uses Prisma ORM 7.10.1 and `@prisma/adapter-pg`. `prisma.config.ts` loads the environment and defines schema, migrations and safe seed paths. All package scripts explicitly pass this config.

The initial migration was generated from the Prisma schema. Migration deployment creates the actual tables; it is not an application test. A safe seed creates only the default settings document and optional explicitly configured first-admin identity. It does not create invented published work or reset existing settings.

```powershell
npm run db:generate
npm run db:deploy
npm run db:seed
npm run admin:setup
```

When changing the schema in development, use `npm run db:migrate -- --name describe_the_change`. Review the generated SQL and commit the schema and migration together. Never run migrate reset against a production database. The initial setup does not require resetting or deleting the PostgreSQL volume.

Docker `POSTGRES_*` values initialize a new data directory; they do not rotate credentials in an existing volume. To rotate a local password, use a privileged PostgreSQL session to change the role password and update `.env` consistently. Do not publish database ports on `0.0.0.0`. Use a least-privileged application role and a separate migration role in production when the provider supports it.

## Separate test database

After the project review, create a disposable test database. Set `TEST_DATABASE_URL` to its connection string. Apply the committed migrations to it in a separate shell with `DATABASE_URL` pointing at that disposable database, then run integration tests from the application shell. The setup guard rejects a missing test URL or a URL identical to the application database. Confirm that differently written URLs do not point to the same physical database; string comparison cannot prove database isolation.

Authenticated browser tests create/delete draft content and must use a disposable review environment. They never belong on production. Public tests may submit unsuccessful form validation and authentication requests; all execution remains deferred until review.

## Production migrations

1. Back up the database or confirm point-in-time recovery.
2. Review SQL for destructive changes, locks and long-running backfills.
3. Use the production migration connection securely, applying `npm run db:deploy` once in the release process.
4. Deploy the compatible application version through Vercel.
5. Perform the separately approved post-deployment verification.

When a provider supplies separate pooled and direct connection URLs, use its direct connection for migration commands and pooled URL for the runtime. Supply the direct connection as `DATABASE_URL` only in the migration shell; no unused `DIRECT_URL` variable is required by this codebase.

## Retention and maintenance

Run `npm run maintenance` from a trusted job environment on an appropriate cadence. It removes expired counters, sessions and verifications, retries pending transactional mail, processes storage deletion jobs, and removes abandoned upload intents/assets. Delivery bodies older than operational windows are deleted because they may contain enquiry information or reset links. The command does not delete enquiries or audit history. Agree on a client-specific enquiry retention policy and implement scheduled retention only after approval.

Media deletion first removes an unreferenced database asset and writes a cleanup job atomically; Cloudinary removal happens after commit and can be retried. Shared foreign-key references prevent accidental deletion. A project deletion removes join rows and preserves media. Category deletion requires explicit unlinking. Admin access management disables accounts instead of permanently deleting identities, preserving accountability.
