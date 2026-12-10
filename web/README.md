# Sahihi Web

The Next.js application for Sahihi.

## Stack

- Next.js App Router
- React
- TypeScript
- Supabase (planned backend)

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

Never commit `.env.local`, a Supabase service-role key, or any other secret. The publishable key is intended for browser use; database access must still be protected by Row Level Security policies.

## Project status

This is the initial application foundation, not a production-ready marketplace. Authentication, database schema, seller tools, moderation, and public catalogue functionality will be implemented in controlled stages.
