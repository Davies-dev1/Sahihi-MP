-- Secure seller application RPCs. These are intentionally callable only by signed-in users.
create or replace function public.apply_as_seller(
  p_business_name text,
  p_description text default null,
  p_location_text text default null,
  p_public_contact_url text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_seller_id uuid;
  v_slug text;
  v_name text;
begin
  if v_user_id is null then
    raise exception 'You must be signed in to apply.' using errcode = '42501';
  end if;
  v_name := btrim(coalesce(p_business_name, ''));
  if char_length(v_name) < 2 or char_length(v_name) > 80 then
    raise exception 'Business name must be between 2 and 80 characters.' using errcode = '22023';
  end if;
  if p_description is not null and char_length(btrim(p_description)) > 500 then
    raise exception 'Description must be 500 characters or fewer.' using errcode = '22023';
  end if;
  if p_location_text is not null and char_length(btrim(p_location_text)) > 120 then
    raise exception 'Location must be 120 characters or fewer.' using errcode = '22023';
  end if;
  if p_public_contact_url is not null and (
    char_length(btrim(p_public_contact_url)) > 500
    or btrim(p_public_contact_url) !~* '^https?://'
  ) then
    raise exception 'Contact link must be a valid HTTP or HTTPS URL.' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user_id::text, 0));
  if exists (
    select 1 from private.seller_memberships sm
    where sm.user_id = v_user_id and sm.status = 'active'
  ) then
    raise exception 'You already have a seller application or seller account.' using errcode = '23505';
  end if;

  v_slug := pg_catalog.btrim(pg_catalog.regexp_replace(pg_catalog.lower(v_name), '[^a-z0-9]+', '-', 'g'), '-');
  if v_slug = '' then v_slug := 'seller'; end if;
  v_slug := pg_catalog.left(v_slug, 55) || '-' ||
    pg_catalog.left(pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', ''), 8);

  insert into public.seller_profiles (
    business_name, slug, description, location_text, public_contact_url, status
  ) values (
    v_name, v_slug,
    nullif(btrim(coalesce(p_description, '')), ''),
    nullif(btrim(coalesce(p_location_text, '')), ''),
    nullif(btrim(coalesce(p_public_contact_url, '')), ''),
    'pending_review'
  ) returning id into v_seller_id;

  insert into private.seller_memberships (seller_id, user_id, role, status)
  values (v_seller_id, v_user_id, 'owner', 'active');
  return v_seller_id;
end;
$$;

revoke all on function public.apply_as_seller(text, text, text, text) from public, anon;
grant execute on function public.apply_as_seller(text, text, text, text) to authenticated;

create or replace function public.get_my_seller_application()
returns table (
  business_name text,
  application_status text,
  location_text text,
  submitted_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select sp.business_name, sp.status, sp.location_text, sp.created_at
  from public.seller_profiles sp
  join private.seller_memberships sm on sm.seller_id = sp.id
  where sm.user_id = auth.uid()
    and sm.status = 'active'
  order by sp.created_at desc
  limit 1;
$$;

revoke all on function public.get_my_seller_application() from public, anon;
grant execute on function public.get_my_seller_application() to authenticated;
