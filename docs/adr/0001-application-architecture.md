# ADR 0001: Application architecture

- **Status:** Accepted for the application rebuild; hosting provider remains open.
- **Date:** 2026-12-10

## Context

Sahihi is intended to become a Kenya-first product discovery marketplace with a credible path to international expansion. It needs public, indexable product and seller pages; authenticated shopper and seller areas; role-aware administration; secure server-side operations; accessible mobile-first interfaces; and a maintainable codebase. Development currently happens from an Android phone, with GitHub and Supabase connected and a strong preference for low-cost tools.

The existing repository is a static HTML/CSS/JavaScript prototype hosted on GitHub Pages. GitHub Pages is suitable for static output but cannot run a full Next.js server application.

## Decision

Adopt **Next.js App Router with TypeScript** as the target application framework.

Use **Supabase PostgreSQL, Auth and Storage** as the initial managed backend, with explicit Row Level Security and server-side authorization for privileged operations.

Use GitHub as the source of truth for code, reviewable commits and automated deployment.

Preserve the existing prototype as a reference during migration. Reuse its working design and interactions where appropriate; do not blindly copy or discard it.

## Why Next.js rather than React + Vite

- Next.js provides an integrated routing and rendering architecture suited to public product and seller pages as well as authenticated application areas.
- Server rendering and static generation can improve initial page delivery and search engine visibility for public marketplace content.
- Server-side capabilities provide a clean path for secure operations that should not run in a public browser.
- Supabase documents a supported Next.js SSR integration using cookie-based sessions.
- Vite is an excellent build tool and can power strong React applications, but would require additional choices and integration for the server rendering and server-side application capabilities we expect to need.

## Hosting decision

Do **not** treat GitHub Pages as the production host for the full application. Keep GitHub for source control and CI/CD.

Choose a Node.js-compatible production host or a verified Next.js deployment adapter after a small deployment proof-of-concept. Compare commercial-use terms, free/paid limits, regional latency, build reliability, logs, secrets management, custom domains, backups and exit/migration options.

Do not assume Vercel Hobby is suitable for a commercial Sahihi service: its current terms restrict Hobby use to personal/non-commercial purposes. Cloudflare documents Next.js deployment paths, but its current recommended vinext path is in beta; validate compatibility before choosing it for production. A provider decision is therefore intentionally deferred rather than guessed.

## Engineering rules

1. Use TypeScript with strict checking; avoid `any` unless justified and documented.
2. Separate presentation, domain logic, data access and privileged server operations.
3. Keep secrets and service-role credentials server-side only.
4. Enforce authorization in backend/database policies, not just the UI.
5. Design database constraints, indexes, ownership and RLS before building data-driven features.
6. Build accessible semantic interfaces and test with keyboard and TalkBack on real mobile devices.
7. Include loading, empty, error, success and permission-denied states in each meaningful flow.
8. Add automated lint, type-check and production-build checks before major feature work.
9. Keep deployment configuration portable and document setup so the project is not locked to one vendor.
10. Keep the first release discovery-first: no checkout or payment processing until separately justified and designed.

## Consequences

The rebuild requires a Node.js build environment and a deployment target beyond GitHub Pages for full server features. This adds initial setup compared with a static Vite application, but avoids designing the core product around static-host limitations. Hosting costs and operational limits must be monitored; no provider or free tier is assumed to be permanently free.

## References

- Next.js static export and deployment capabilities: https://nextjs.org/docs/app/guides/static-exports and https://nextjs.org/docs/app/guides/deploying
- Supabase SSR setup: https://supabase.com/docs/guides/auth/server-side/creating-a-client
- Vercel Hobby commercial-use terms: https://vercel.com/legal/terms
- Cloudflare Next.js deployment guidance: https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/
