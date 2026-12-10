-- Lock down private catalog tables and index report lookups.
grant usage on schema private to service_role;
grant all on private.seller_memberships, private.listing_reports to service_role;

create index listing_reports_product_idx on private.listing_reports (product_id) where product_id is not null;
create index listing_reports_reporter_idx on private.listing_reports (reporter_user_id) where reporter_user_id is not null;
