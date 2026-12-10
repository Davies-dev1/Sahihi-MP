-- Sahihi catalog foundation
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  parent_id uuid references public.categories(id) on delete restrict,
  display_order integer not null default 0,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  constraint categories_name_not_blank check (length(btrim(name)) > 0),
  constraint categories_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

create table public.seller_profiles (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  slug text not null unique,
  description text,
  logo_path text,
  location_text text,
  public_contact_url text,
  status text not null default 'pending_review',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint seller_business_name_not_blank check (length(btrim(business_name)) > 0),
  constraint seller_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint seller_status_valid check (status in ('pending_review', 'active', 'suspended', 'closed'))
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.seller_profiles(id) on delete restrict,
  category_id uuid not null references public.categories(id) on delete restrict,
  title text not null,
  slug text not null,
  description text,
  brand text,
  condition text not null default 'new',
  price_amount numeric(12,2),
  currency char(3) not null default 'KES',
  price_type text not null default 'fixed',
  availability_status text not null default 'not_confirmed',
  listing_status text not null default 'draft',
  location_text text,
  published_at timestamptz,
  last_confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint product_title_not_blank check (length(btrim(title)) > 0),
  constraint product_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint product_slug_per_seller unique (seller_id, slug),
  constraint product_condition_valid check (condition in ('new', 'used', 'refurbished', 'not_specified')),
  constraint product_price_nonnegative check (price_amount is null or price_amount >= 0),
  constraint product_price_type_valid check (price_type in ('fixed', 'from', 'on_request', 'not_listed')),
  constraint product_availability_valid check (availability_status in ('available', 'out_of_stock', 'not_confirmed')),
  constraint product_listing_status_valid check (listing_status in ('draft', 'pending_review', 'published', 'rejected', 'archived'))
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null unique,
  alt_text text not null,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint image_alt_text_not_blank check (length(btrim(alt_text)) > 0)
);

create table private.seller_memberships (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.seller_profiles(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner',
  status text not null default 'active',
  created_at timestamptz not null default now(),
  unique (seller_id, user_id),
  constraint seller_membership_role_valid check (role in ('owner', 'manager', 'editor')),
  constraint seller_membership_status_valid check (status in ('active', 'revoked'))
);

create table private.listing_reports (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete set null,
  reporter_user_id uuid references auth.users(id) on delete set null,
  reason text not null,
  details text,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  constraint report_reason_not_blank check (length(btrim(reason)) > 0),
  constraint report_status_valid check (status in ('open', 'reviewing', 'resolved', 'dismissed'))
);

create index products_public_browse_idx on public.products (category_id, published_at desc) where listing_status = 'published';
create index products_seller_status_idx on public.products (seller_id, listing_status);
create index product_images_product_order_idx on public.product_images (product_id, display_order);
create index categories_parent_order_idx on public.categories (parent_id, display_order);
create index seller_memberships_user_status_idx on private.seller_memberships (user_id, status);
create index listing_reports_status_created_idx on private.listing_reports (status, created_at);

alter table public.categories enable row level security;
alter table public.seller_profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table private.seller_memberships enable row level security;
alter table private.listing_reports enable row level security;

grant select on public.categories, public.seller_profiles, public.products, public.product_images to anon, authenticated;
grant all on public.categories, public.seller_profiles, public.products, public.product_images to service_role;

create policy "Active categories are publicly readable" on public.categories for select to anon, authenticated using (is_active = true);
create policy "Active seller profiles are publicly readable" on public.seller_profiles for select to anon, authenticated using (status = 'active');
create policy "Published products from active sellers are publicly readable" on public.products for select to anon, authenticated using (
  listing_status = 'published' and exists (
    select 1 from public.seller_profiles s where s.id = seller_id and s.status = 'active'
  )
);
create policy "Images of published products are publicly readable" on public.product_images for select to anon, authenticated using (
  exists (
    select 1 from public.products p
    join public.seller_profiles s on s.id = p.seller_id
    where p.id = product_id and p.listing_status = 'published' and s.status = 'active'
  )
);
