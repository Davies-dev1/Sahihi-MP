# Sahihi Web

The Next.js application for Sahihi, maintained in the `web/` directory. The original root-level static prototype is preserved separately.

## Stack

- Next.js App Router, React and TypeScript
- Supabase Auth, PostgreSQL and private Storage
- Server-side Supabase access using the publishable key and Row Level Security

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

Set these values in `.env.local` for local development, or in the hosting provider's environment-variable settings for deployment:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Never commit `.env.local`, a Supabase service-role key, or any other secret. The publishable key is intended for public application use; database access must remain protected by Row Level Security and server-side authorization.

## Current implementation

- Public homepage, About, safety guidance and product discovery.
- Catalogue reads active categories and published products from Supabase.
- Search and category filtering.
- Authentication, seller applications and seller application status.
- Product submission with up to six JPEG, PNG or WebP images.
- Private product-image storage and signed URLs for published product images.
- Admin review queues for seller applications and product listings.

The Next.js app is configured for Netlify deployment through the repository-root `netlify.toml`. The separate root-level GitHub Pages prototype remains unchanged.

## Not yet production-ready

- End-to-end seller, image upload, moderation and public display flows still need real-account testing.
- The first administrator must be provisioned securely after the admin account is created.
- Reporting workflows, operational moderation processes, payment, order fulfilment, returns and customer support are not complete.
- Do not imply buyer protection, guaranteed seller authenticity, stock availability or delivery guarantees.

This is an active development build, not a production-ready marketplace.
