-- Seed the first public Sahihi product categories.
insert into public.categories (name, slug, description, display_order, is_active)
values
  ('Electronics', 'electronics', 'Phones, computers and everyday technology.', 10, true),
  ('Fashion', 'fashion', 'Clothing, shoes and accessories.', 20, true),
  ('Home & living', 'home-living', 'Useful products for your home and everyday spaces.', 30, true),
  ('Beauty & personal care', 'beauty-personal-care', 'Personal care, grooming and beauty products.', 40, true),
  ('Sports & outdoors', 'sports-outdoors', 'Sports equipment, outdoor gear and active living.', 50, true),
  ('Automotive', 'automotive', 'Vehicle accessories, parts and useful motoring products.', 60, true)
on conflict (slug) do update
set name = excluded.name,
    description = excluded.description,
    display_order = excluded.display_order,
    is_active = excluded.is_active;
