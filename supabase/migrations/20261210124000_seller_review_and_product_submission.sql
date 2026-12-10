-- Private administrator registry and controlled seller/product workflows.
-- Administrator membership is provisioned out-of-band by a trusted database operator.
-- No public client can insert or modify administrator records.

create table if not exists private.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table private.admin_users enable row level security;
revoke all on table private.admin_users from public, anon, authenticated;
grant all on table private.admin_users to service_role;

alter table public.seller_profiles
  drop constraint if exists seller_status_valid;
alter table public.seller_profiles
  drop constraint if exists seller_profiles_status_check;
alter table public.seller_profiles
  add constraint seller_profiles_status_check
  check (status = any (array['pending_review','active','rejected','suspended','closed']::text[]));

create or replace function public.get_pending_seller_applications()
returns table (
  seller_id uuid,
  business_name text,
  description text,
  location_text text,
  public_contact_url text,
  submitted_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not exists (
    select 1 from private.admin_users a where a.user_id = (select auth.uid())
  ) then
    raise exception 'Administrator access required.' using errcode = '42501';
  end if;

  return query
  select sp.id, sp.business_name, sp.description, sp.location_text,
         sp.public_contact_url, sp.created_at
  from public.seller_profiles sp
  where sp.status = 'pending_review'
  order by sp.created_at asc;
end;
$$;

revoke all on function public.get_pending_seller_applications() from public, anon;
grant execute on function public.get_pending_seller_applications() to authenticated;

create or replace function public.review_seller_application(
  p_seller_id uuid,
  p_decision text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_new_status text;
begin
  if (select auth.uid()) is null or not exists (
    select 1 from private.admin_users a where a.user_id = (select auth.uid())
  ) then
    raise exception 'Administrator access required.' using errcode = '42501';
  end if;

  if p_decision not in ('approve','reject') then
    raise exception 'Decision must be approve or reject.' using errcode = '22023';
  end if;
  v_new_status := case when p_decision = 'approve' then 'active' else 'rejected' end;

  update public.seller_profiles
  set status = v_new_status, updated_at = pg_catalog.now()
  where id = p_seller_id and status = 'pending_review';

  if not found then
    raise exception 'Pending seller application not found.' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.review_seller_application(uuid,text) from public, anon;
grant execute on function public.review_seller_application(uuid,text) to authenticated;

create or replace function public.submit_product_listing(
  p_category_id uuid,
  p_title text,
  p_description text default null,
  p_brand text default null,
  p_condition text default 'new',
  p_price_amount numeric default null,
  p_currency text default 'KES',
  p_price_type text default 'fixed',
  p_availability_status text default 'not_confirmed',
  p_location_text text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_seller_id uuid;
  v_product_id uuid;
  v_title text;
  v_slug text;
begin
  if v_user_id is null then
    raise exception 'You must be signed in.' using errcode = '42501';
  end if;

  v_title := pg_catalog.btrim(coalesce(p_title,''));
  if pg_catalog.char_length(v_title) < 3 or pg_catalog.char_length(v_title) > 120 then
    raise exception 'Product title must be between 3 and 120 characters.' using errcode = '22023';
  end if;
  if p_description is not null and pg_catalog.char_length(pg_catalog.btrim(p_description)) > 2000 then
    raise exception 'Description must be 2,000 characters or fewer.' using errcode = '22023';
  end if;
  if p_brand is not null and pg_catalog.char_length(pg_catalog.btrim(p_brand)) > 80 then
    raise exception 'Brand must be 80 characters or fewer.' using errcode = '22023';
  end if;
  if p_location_text is not null and pg_catalog.char_length(pg_catalog.btrim(p_location_text)) > 120 then
    raise exception 'Location must be 120 characters or fewer.' using errcode = '22023';
  end if;
  if p_condition not in ('new','used','refurbished','not_specified') then
    raise exception 'Invalid product condition.' using errcode = '22023';
  end if;
  if p_price_type not in ('fixed','from','on_request','not_listed') then
    raise exception 'Invalid price type.' using errcode = '22023';
  end if;
  if p_availability_status not in ('available','out_of_stock','not_confirmed') then
    raise exception 'Invalid availability status.' using errcode = '22023';
  end if;
  if p_price_amount is not null and p_price_amount < 0 then
    raise exception 'Price cannot be negative.' using errcode = '22023';
  end if;
  if p_currency !~ '^[A-Z]{3}$' then
    raise exception 'Currency must be a three-letter uppercase code.' using errcode = '22023';
  end if;

  select sm.seller_id into v_seller_id
  from private.seller_memberships sm
  join public.seller_profiles sp on sp.id = sm.seller_id
  where sm.user_id = v_user_id
    and sm.status = 'active'
    and sm.role in ('owner','manager','editor')
    and sp.status = 'active'
  order by sm.created_at desc
  limit 1;

  if v_seller_id is null then
    raise exception 'An approved seller account is required before submitting products.' using errcode = '42501';
  end if;

  if not exists (
    select 1 from public.categories c
    where c.id = p_category_id and c.is_active = true
  ) then
    raise exception 'Choose an active product category.' using errcode = '22023';
  end if;

  v_slug := pg_catalog.btrim(
    pg_catalog.regexp_replace(pg_catalog.lower(v_title), '[^a-z0-9]+', '-', 'g'), '-'
  );
  if v_slug = '' then v_slug := 'product'; end if;
  v_slug := pg_catalog.left(v_slug, 55) || '-' ||
    pg_catalog.left(pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', ''), 8);

  insert into public.products (
    seller_id, category_id, title, slug, description, brand, condition,
    price_amount, currency, price_type, availability_status, listing_status, location_text
  ) values (
    v_seller_id, p_category_id, v_title, v_slug,
    nullif(pg_catalog.btrim(coalesce(p_description,'')), ''),
    nullif(pg_catalog.btrim(coalesce(p_brand,'')), ''),
    p_condition, p_price_amount, p_currency, p_price_type, p_availability_status,
    'pending_review', nullif(pg_catalog.btrim(coalesce(p_location_text,'')), '')
  )
  returning id into v_product_id;

  return v_product_id;
end;
$$;

revoke all on function public.submit_product_listing(uuid,text,text,text,text,numeric,text,text,text,text) from public, anon;
grant execute on function public.submit_product_listing(uuid,text,text,text,text,numeric,text,text,text,text) to authenticated;
