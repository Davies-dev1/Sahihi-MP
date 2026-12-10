-- Product moderation queue and immutable decision history.
create table if not exists private.moderation_events (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid not null references auth.users(id) on delete restrict,
  target_type text not null check (target_type in ('seller','product')),
  target_id uuid not null,
  decision text not null check (decision in ('approve','reject')),
  created_at timestamptz not null default now()
);
alter table private.moderation_events enable row level security;
revoke all on table private.moderation_events from public, anon, authenticated;
grant all on table private.moderation_events to service_role;
create index if not exists moderation_events_admin_created_idx
  on private.moderation_events (admin_user_id, created_at desc);

create or replace function public.get_pending_product_listings()
returns table (
  product_id uuid, title text, description text, brand text, price_amount numeric,
  currency text, condition text, availability_status text, location_text text,
  created_at timestamptz, seller_id uuid, business_name text, category_name text
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not exists (
    select 1 from private.admin_users a where a.user_id = (select auth.uid())
  ) then
    raise exception 'Administrator access required.' using errcode = '42501';
  end if;
  return query
  select p.id, p.title, p.description, p.brand, p.price_amount, p.currency,
         p.condition, p.availability_status, p.location_text, p.created_at,
         p.seller_id, s.business_name, c.name
  from public.products p
  join public.seller_profiles s on s.id = p.seller_id
  join public.categories c on c.id = p.category_id
  where p.listing_status = 'pending_review'
  order by p.created_at asc;
end;
$$;
revoke all on function public.get_pending_product_listings() from public, anon;
grant execute on function public.get_pending_product_listings() to authenticated;

create or replace function public.review_product_listing(p_product_id uuid, p_decision text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_admin_id uuid := (select auth.uid());
  v_seller_id uuid;
  v_category_active boolean;
  v_new_status text;
begin
  if v_admin_id is null or not exists (
    select 1 from private.admin_users a where a.user_id = v_admin_id
  ) then
    raise exception 'Administrator access required.' using errcode = '42501';
  end if;
  if p_decision not in ('approve','reject') then
    raise exception 'Decision must be approve or reject.' using errcode = '22023';
  end if;
  select p.seller_id, c.is_active into v_seller_id, v_category_active
  from public.products p join public.categories c on c.id = p.category_id
  where p.id = p_product_id and p.listing_status = 'pending_review'
  for update of p;
  if not found then
    raise exception 'Pending product listing not found.' using errcode = 'P0002';
  end if;
  if p_decision = 'approve' then
    if not v_category_active or not exists (
      select 1 from public.seller_profiles s where s.id = v_seller_id and s.status = 'active'
    ) then
      raise exception 'Seller or category is not active.' using errcode = '22023';
    end if;
    v_new_status := 'published';
    update public.products set listing_status = v_new_status,
      published_at = pg_catalog.now(), updated_at = pg_catalog.now() where id = p_product_id;
  else
    v_new_status := 'rejected';
    update public.products set listing_status = v_new_status,
      published_at = null, updated_at = pg_catalog.now() where id = p_product_id;
  end if;
  insert into private.moderation_events(admin_user_id,target_type,target_id,decision)
  values (v_admin_id,'product',p_product_id,p_decision);
end;
$$;
revoke all on function public.review_product_listing(uuid,text) from public, anon;
grant execute on function public.review_product_listing(uuid,text) to authenticated;


-- Record seller decisions in the same private moderation audit trail.
create or replace function public.review_seller_application(p_seller_id uuid, p_decision text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_admin_id uuid := (select auth.uid());
  v_new_status text;
begin
  if v_admin_id is null or not exists (
    select 1 from private.admin_users a where a.user_id = v_admin_id
  ) then
    raise exception 'Administrator access required.' using errcode = '42501';
  end if;
  if p_decision not in ('approve','reject') then
    raise exception 'Decision must be approve or reject.' using errcode = '22023';
  end if;
  v_new_status := case when p_decision = 'approve' then 'active' else 'rejected' end;
  update public.seller_profiles set status = v_new_status, updated_at = pg_catalog.now()
  where id = p_seller_id and status = 'pending_review';
  if not found then
    raise exception 'Pending seller application not found.' using errcode = 'P0002';
  end if;
  insert into private.moderation_events(admin_user_id,target_type,target_id,decision)
  values (v_admin_id,'seller',p_seller_id,p_decision);
end;
$$;
revoke all on function public.review_seller_application(uuid,text) from public, anon;
grant execute on function public.review_seller_application(uuid,text) to authenticated;
