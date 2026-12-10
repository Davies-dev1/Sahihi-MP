import { getSupabaseServerClient } from "@/lib/supabase/server";

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
};

export type Product = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  brand: string | null;
  condition: string;
  price_amount: number | null;
  currency: string;
  price_type: string;
  availability_status: string;
  location_text: string | null;
  seller_profiles: { business_name: string; slug: string; location_text: string | null; public_contact_url: string | null };
  categories: { name: string; slug: string };
};

export async function getCatalogue({
  searchTerm,
  categorySlug,
}: {
  searchTerm: string;
  categorySlug: string;
}) {
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    return {
      categories: [] as Category[],
      products: [] as Product[],
      configured: false,
      hasError: false,
    };
  }

  const [categoriesResult, productsResult] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug, description")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .order("name", { ascending: true }),
    (() => {
      let query = supabase
        .from("products")
        .select(
          "id, title, slug, description, brand, condition, price_amount, currency, price_type, availability_status, location_text, seller_profiles!inner(business_name, slug, location_text, public_contact_url), categories!inner(name, slug)",
        )
        .eq("listing_status", "published")
        .order("published_at", { ascending: false })
        .limit(24);

      if (searchTerm) {
        query = query.ilike("title", `%${searchTerm}%`);
      }

      if (categorySlug) {
        query = query.eq("categories.slug", categorySlug);
      }

      return query;
    })(),
  ]);

  if (categoriesResult.error) {
    console.error("Sahihi category query failed:", categoriesResult.error.message);
  }

  if (productsResult.error) {
    console.error("Sahihi product query failed:", productsResult.error.message);
  }

  return {
    categories: (categoriesResult.data ?? []) as unknown as Category[],
    products: (productsResult.data ?? []) as unknown as Product[],
    configured: true,
    hasError: Boolean(categoriesResult.error || productsResult.error),
  };
}
