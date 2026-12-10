-- Private product image storage for Sahihi.
-- Pending listings stay private; published images are served with short-lived signed URLs.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images-private', 'product-images-private', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = false, file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

create or replace function public.can_upload_product_image(p_object_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_product_id uuid;
begin
  if auth.uid() is null
     or p_object_name !~ '^[0-9a-fA-F-]{36}/[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp)$' then
    return false;
  end if;
  v_product_id := split_part(p_object_name, '/', 1)::uuid;
  return exists (
    select 1
    from public.products p
    join public.seller_profiles s on s.id = p.seller_id
    join private.seller_memberships m on m.seller_id = s.id
    where p.id = v_product_id
      and p.listing_status = 'pending_review'
      and s.status = 'active'
      and m.user_id = auth.uid()
      and m.status = 'active'
      and m.role in ('owner', 'manager', 'editor')
  );
exception when invalid_text_representation then
  return false;
end;
$$;

revoke all on function public.can_upload_product_image(text) from public, anon;
grant execute on function public.can_upload_product_image(text) to authenticated;

create policy "Sellers upload images for their pending products"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'product-images-private'
  and public.can_upload_product_image(name)
);

create policy "Sellers delete images from their pending products"
on storage.objects for delete to authenticated
using (
  bucket_id = 'product-images-private'
  and public.can_upload_product_image(name)
);

create policy "Published product images can be signed for viewing"
on storage.objects for select to anon, authenticated
using (
  bucket_id = 'product-images-private'
  and exists (
    select 1
    from public.product_images pi
    join public.products p on p.id = pi.product_id
    join public.seller_profiles s on s.id = p.seller_id
    where pi.storage_path = storage.objects.name
      and p.listing_status = 'published'
      and s.status = 'active'
  )
);

create or replace function public.register_product_image(
  p_product_id uuid,
  p_storage_path text,
  p_alt_text text,
  p_display_order integer default 0
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_image_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if p_alt_text is null or length(btrim(p_alt_text)) < 3 or length(p_alt_text) > 200 then
    raise exception 'Image description must be between 3 and 200 characters' using errcode = '22023';
  end if;
  if p_display_order < 0 or p_display_order > 5 then
    raise exception 'Invalid image order' using errcode = '22023';
  end if;
  if p_storage_path !~ ('^' || p_product_id::text || '/[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp)$') then
    raise exception 'Invalid image storage path' using errcode = '22023';
  end if;
  if not exists (
    select 1
    from public.products p
    join public.seller_profiles s on s.id = p.seller_id
    join private.seller_memberships m on m.seller_id = s.id
    where p.id = p_product_id
      and p.listing_status = 'pending_review'
      and s.status = 'active'
      and m.user_id = auth.uid()
      and m.status = 'active'
      and m.role in ('owner', 'manager', 'editor')
  ) then
    raise exception 'You cannot add images to this product' using errcode = '42501';
  end if;
  if not exists (
    select 1 from storage.objects o
    where o.bucket_id = 'product-images-private' and o.name = p_storage_path
  ) then
    raise exception 'Uploaded image not found' using errcode = '22023';
  end if;
  if (select count(*) from public.product_images pi where pi.product_id = p_product_id) >= 6 then
    raise exception 'A product can have at most six images' using errcode = '22023';
  end if;
  insert into public.product_images (product_id, storage_path, alt_text, display_order)
  values (p_product_id, p_storage_path, btrim(p_alt_text), p_display_order)
  returning id into v_image_id;
  return v_image_id;
end;
$$;

revoke all on function public.register_product_image(uuid, text, text, integer) from public, anon;
grant execute on function public.register_product_image(uuid, text, text, integer) to authenticated;


create or replace function public.unregister_product_images(
  p_product_id uuid,
  p_storage_paths text[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not exists (
    select 1
    from public.products p
    join public.seller_profiles s on s.id = p.seller_id
    join private.seller_memberships m on m.seller_id = s.id
    where p.id = p_product_id
      and p.listing_status = 'pending_review'
      and s.status = 'active'
      and m.user_id = auth.uid()
      and m.status = 'active'
      and m.role in ('owner', 'manager', 'editor')
  ) then
    raise exception 'You cannot remove images from this product' using errcode = '42501';
  end if;
  delete from public.product_images
  where product_id = p_product_id and storage_path = any(p_storage_paths);
end;
$$;

revoke all on function public.unregister_product_images(uuid, text[]) from public, anon;
grant execute on function public.unregister_product_images(uuid, text[]) to authenticated;
