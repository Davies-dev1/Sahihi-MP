# Sahihi Web

The Next.js application for Sahihi, maintained in the `web/` directory. The original root-level static prototype is preserved separately.

## Stack

- Next.js App Router
- React
- TypeScript
- Supabase PostgreSQL (public catalogue reads are connected; Auth and Storage workflows are not yet implemented)

## Requirements

- Node.js 20.9 or newer
- npm

## Install and run

From this directory:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Then open http://localhost:3000.

## Quality checks

```bash
npm run lint
npm run typecheck
npm run build
```

## Environment variables

Copy `.env.example` to `.env.local` and fill in the Supabase project URL and publishable key.

Never commit `.env.local`, a Supabase service-role key, or any other secret. The publishable key is intended for public application use; database access must still be protected by Row Level Security policies.

## Current implementation

- Public homepage, About, safety guidance and product discovery pages.
- Discovery reads active categories and published products from Supabase.
- Product search currently matches product titles only.
- The public catalogue is currently empty until approved seller listings exist.
- Authentication, seller onboarding, product submission, image upload, moderation, reporting and product detail pages are not implemented.
- The Next.js application is not deployed. GitHub Pages serves the separate static prototype.

This is an in-progress foundation, not a production-ready marketplace. Do not use it to process payments or imply buyer protection, seller verification or stock guarantees.
