# Architecture and database design

## Application boundaries

Next.js App Router provides server-rendered public pages and a separately protected CMS. React Server Components read feature query modules. Client components implement forms, navigation, galleries and selected animation. Server Actions perform CMS and enquiry writes; Route Handlers expose authentication, signed media permissions and page counts. There is no Express server.

`src/features` owns content validation, queries, mutations and authorization boundaries. `src/lib` owns database access, provider configuration, email delivery and security helpers. Public pages share editorial components; CMS pages share declarative field definitions, forms and tables without dynamically trusting model names from requests.

Prisma 7 uses the PostgreSQL driver adapter with a bounded pool and a singleton during development. Content reads use request-local React memoization where reused. Public pages are dynamically rendered so published changes appear without stale private/shared caching. Lists use bounded queries and pagination. Admin pages and API responses use private, no-store headers. Public image delivery uses Next Image; browser uploads go directly to Cloudinary.

## Models, relationships and deletion policy

| Model             | Purpose and relationships                                                          | Integrity and indexes                                                                               |
| ----------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| User              | Admin identity, role and active state; owns sessions, accounts, notes and activity | Unique email; role comes from the server; credentials are never returned to the browser             |
| Session           | Better Auth session linked to User                                                 | Unique token, indexes on user and expiration; cascades when user is deleted                         |
| Account           | Better Auth credential hash and optional provider fields                           | Unique provider/account pair; user index; cascades with user                                        |
| Verification      | Better Auth expiring reset verification                                            | Identifier and expiry indexes; managed by the library                                               |
| AuthRateLimit     | Better Auth database-backed throttling                                             | Unique key and atomic library counters                                                              |
| PortfolioProject  | Project copy, publication, cover, service, SEO and ordering                        | Unique slug; publication/featured/order, service and created-date indexes                           |
| PortfolioCategory | Reusable portfolio collection                                                      | Unique slug; links through ProjectCategory                                                          |
| ProjectCategory   | Many-to-many project/category relation                                             | Composite primary key, category index; join rows cascade with either endpoint                       |
| MediaAsset        | Cloudinary identity and verified file metadata                                     | Unique public ID; type/date index; all content references restrict deletion                         |
| ProjectMedia      | Ordered project gallery                                                            | Composite project/media key; media index; cascades with project, restricts media deletion           |
| Service           | Published offering, descriptions, features, process, cover and SEO                 | Unique slug; publication/order index; projects and enquiries keep working if a service is deleted   |
| ServiceMedia      | Ordered service gallery                                                            | Composite key, media index; cascades with service, restricts media deletion                         |
| Testimonial       | Client feedback, optional media/embed/project                                      | Publication/featured/order index; image deletion restricted, project removal sets relation null     |
| TeamMember        | Published staff profile, portrait and social links                                 | Publication/order and portrait indexes; portrait deletion restricted                                |
| Enquiry           | Contact details, request, optional service/date and workflow state                 | Unique submission ID; status/date, email and service indexes; service removal sets relation null    |
| EnquiryNote       | Internal notes and status history, linked to enquiry and optional author           | Enquiry/date and author indexes; enquiry removal cascades, author removal sets null                 |
| SiteSettings      | One validated settings document per independent deployment                         | Fixed singleton key; schema validates branding, URLs, colors, page copy and section controls        |
| SeoMetadata       | Static-page metadata, robots and sitemap controls                                  | Unique site-relative path                                                                           |
| ActivityLog       | Admin actions with optional actor                                                  | Actor and created-date indexes; actor removal preserves history with null actor                     |
| RateLimit         | Hashed, bounded time-window abuse counters for forms/uploads                       | Expiration index; raw IPs are not stored                                                            |
| EmailDelivery     | Durable transactional mail outbox                                                  | Unique delivery key, sent/date index and row locks against concurrent SMTP sends; stable Message-ID |
| UploadIntent      | Time-limited permission for an admin-specific Cloudinary public ID                 | Expiry index; finalization checks identity, type, size, duration and actual provider metadata       |
| MediaDeletion     | Storage cleanup jobs after reference-safe database deletion                        | Deletion remains retryable if the provider is unavailable                                           |
| PageView          | Optional aggregate page counter                                                    | One row per public path, no cookies or visitor identifiers                                          |

Stable UUID identifiers are used throughout; provider state and singleton/counter records use appropriate stable keys. `createdAt` and `updatedAt` are retained on content records. PostgreSQL foreign keys protect relational references. Multi-step content, enquiry and identity changes use transactions. Category deletion is rejected while a project still uses the category. Shared media is preserved when a project/service is deleted.

Site settings store validated composition data in JSON because this platform has one settings document per deployment. Content, galleries and enquiries remain relational. Media URLs used in settings and SEO are checked before deleting assets.

## Authentication and security

Better Auth was selected over a hand-built session system and JWT-only credential flows. It supplies maintained password hashing (scrypt), session tokens, cookie handling, origin protection, reset verification and database rate limiting. Public registration is disabled. A terminal-only bootstrap creates the first super admin; further admins receive password-setting invitations.

The admin layout checks a session on the server, and each privileged page, Server Action and media endpoint independently checks its resource permission. Every permission decision reloads the active user and role from PostgreSQL. Editors can manage content and enquiries; users, settings and SEO are reserved for super admins. Role/access changes revoke existing sessions. The last active super admin cannot be removed through access management. Users cannot demote or disable themselves.

Next.js Server Action origin protections are supplemented by explicit origin checks. Better Auth verifies trusted origins. Admin cookies are HTTP-only, secure in production and governed by the authentication library. Database-backed limits work across server instances. On Vercel, form/upload limits use the platform-overwritten client IP header; local development deliberately shares a local bucket. Other reverse proxies need an explicitly trusted IP adapter before production.

Text is rendered as React text and email text is escaped. Embeds only accept recognized HTTPS YouTube/Vimeo patterns. Headers set frame restrictions, MIME protection, referrer and permissions policy, HSTS in production and a CSP. The CSP allows inline Next.js bootstrapping; a future nonce implementation can tighten script policy after deployment-specific review. This implementation has not undergone security verification yet.

## Sources consulted during implementation

- [Installed Next.js authentication guidance](https://nextjs.org/docs/app/guides/authentication)
- [Better Auth Next.js integration](https://better-auth.com/docs/integrations/next)
- [Better Auth Prisma adapter](https://better-auth.com/docs/adapters/prisma)
- [Better Auth email/password and reset flows](https://better-auth.com/docs/authentication/email-password)
- [Prisma 7 PostgreSQL](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/postgresql)
- [Cloudinary upload signatures](https://cloudinary.com/documentation/upload_images#generating_authentication_signatures)
- [Turnstile server verification](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
