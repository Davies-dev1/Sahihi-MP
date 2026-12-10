# Sahihi Product and Technical Blueprint

**Status:** Working blueprint — architecture and scope baseline  
**Product:** Sahihi  
**Market:** Kenya-first  
**Current model:** Product discovery marketplace; buyers contact sellers directly. Sahihi does not initially process payments or fulfil orders.

## 1. Product direction

Sahihi helps shoppers discover products from sellers, understand available information, assess seller transparency, and take the next step with greater confidence.

**Brand promise:** Good finds. Clear details. More confidence.

Sahihi must be more useful than a basic directory. Its differentiation should come from clear product information, freshness of listings, transparent seller information, useful discovery, and responsible trust practices.

## 2. Business model

Start with free standard seller listings. Consider monetisation only after Sahihi demonstrates value:
1. Clearly labelled promoted listings.
2. Optional seller subscriptions and business tools.
3. Relevant business advertising and partnerships.
4. Transaction commissions only if Sahihi later introduces a platform-mediated transaction flow.

Never sell personal data, sell verification status, disguise advertising as organic ranking, or promise sales.

## 3. Initial user groups

- Shoppers discovering products and comparing available information.
- Sellers and small businesses creating and maintaining listings.
- Sahihi administrators reviewing sellers, listings, reports and platform activity.

## 4. Proposed public and account areas

Proposed routes, subject to architecture review:
- / — homepage
- /discover — search and browse products
- /categories and /categories/:slug — category discovery
- /products/:slug — dedicated product details
- /sellers/:slug — public seller profile
- /about — dedicated About page
- /how-it-works — how the platform works
- /safety — safety guidance and platform boundaries
- /help — help and support
- /report — report a listing or seller
- /sell — seller introduction and onboarding entry
- /register and /login — account access
- /seller/dashboard — seller workspace
- /seller/products — seller listing management
- /account and /saved — shopper account and saved items
- /admin — restricted administration and moderation

Every route needs a defined purpose, access rules, empty/loading/error states, mobile layout and accessibility behaviour. Do not build every route before the underlying flows are designed.

## 5. Core journeys

### Shopper
Discover → search/filter → inspect product → inspect seller → contact seller → independently agree payment, delivery and other transaction terms.

### Seller
Learn about Sahihi → register/sign in → create seller profile → submit listing → review/moderation where required → publish → maintain accurate information → respond to enquiries.

### Administrator
Review queues → assess reports and listings → take documented moderation action → communicate decisions → audit activity and handle appeals/support.

## 6. Trust, safety and transparency

- Distinguish verified facts, seller-provided claims and unverified information.
- Show when listing information was last updated or confirmed.
- Define what each verification label means and what it does not mean.
- Provide reporting, moderation, abuse handling and audit history.
- Do not imply Sahihi guarantees authenticity, stock, payment, delivery, returns or seller conduct unless a future service explicitly supports that promise.
- Minimise personal data collection and restrict access by role.
- Prepare privacy, terms, seller rules and Kenya compliance review before public launch.

## 7. Technical direction

### Current implementation status (10 December 2026)
- The original root-level static HTML/CSS/JavaScript prototype is preserved.
- A separate Next.js App Router + React + TypeScript application exists in `web/`.
- The Next.js application has homepage, discovery, About and safety pages.
- Discovery reads active categories and published products from the Supabase public schema. Search currently matches product titles only.
- Supabase catalogue tables, initial categories and public-read RLS policies are applied.
- GitHub Actions currently runs dependency installation, ESLint, TypeScript checking and a production build successfully.
- The Next.js application is not deployed. GitHub Pages continues to serve the separate static prototype.

### Technical direction
- Continue with Next.js App Router and TypeScript for the multi-page application, subject to a commercially suitable hosting decision.
- Continue using the existing Supabase project for PostgreSQL, Auth and Storage where appropriate.
- Use GitHub for version control, reviewable commits and CI.
- Keep secrets out of client-side code. Use server-side or trusted backend operations for privileged actions.
- Enforce authorization in the database/backend, not only by hiding interface controls.

The current architecture is an implementation direction, not proof of production readiness. Reassess hosting terms and operational costs before deployment.

## 8. Data domains to design

Before creating tables, model at least:
- user profiles and roles
- seller/business profiles
- categories
- products/listings
- product images and storage ownership
- listing status, review and freshness timestamps
- seller verification evidence and status history
- saved products
- enquiries/contact events where appropriate
- reports and moderation actions
- audit events
- subscription/promotional entitlements (later phase)

Define ownership, foreign keys, constraints, indexes, retention, access policies and Row Level Security (RLS) for every relevant table.

## 9. Quality requirements

Every feature must be reviewed for:
- mobile-first responsive behaviour
- TalkBack and keyboard accessibility
- semantic HTML, labels, focus order and visible focus
- loading, empty, error and success states
- validation and safe handling of untrusted input
- authorization and privacy
- performance and low-bandwidth use
- maintainability and test coverage
- clear, truthful user-facing language

## 10. Delivery sequence

1. Complete repository, product and technical audit.
2. Confirm product requirements, user journeys, route map and architecture decision.
3. Design database, roles, permissions, RLS and storage rules.
4. Establish application foundation, routing, design system and automated checks.
5. Build public discovery and product/seller pages.
6. Build authentication and seller onboarding/management.
7. Build reporting, moderation and admin operations.
8. Add saved items, enquiry workflows and support.
9. Test accessibility, security, reliability, performance and real-device behaviour.
10. Pilot with a limited group of real sellers and shoppers; measure usefulness before monetisation.

## 11. Open questions to validate

- Which initial product categories have the strongest unmet discovery need?
- What information can sellers reliably keep current?
- What evidence should support seller verification, and what does a badge mean?
- Which contact methods do shoppers and sellers prefer?
- What makes sellers willing to maintain listings and eventually pay?
- What moderation capacity and policies are realistic for the first launch?

Validate these through research and a small pilot, not assumptions.

## 12. Current prototype limitations

- About is an anchor section, not a separate page.
- The catalogue and product details are demonstration-only.
- No real seller or product listings exist yet; the catalogue currently has six seeded categories and zero listings.
- Authentication, seller dashboard, seller submissions, product detail pages, image upload, enquiry flow, admin console and moderation workflow are not implemented.
- Product search currently matches titles only; there is no description/brand search or advanced filtering.
- No browser-based end-to-end, accessibility automation, load or penetration tests have been run.
- No production deployment or hosting provider has been selected.
- Seller verification, listing freshness, reporting operations and appeals need explicit policies and implementation before launch.

**Decision rule:** Build the smallest complete, trustworthy end-to-end experience first. Do not add features merely because they are common in other marketplaces.
