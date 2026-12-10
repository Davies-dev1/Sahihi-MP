import { getSupabaseServerClient } from "@/lib/supabase/server";

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
};

export type ProductImage = {
  url: string;
  alt_text: string;
  display_order: number;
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
  images: ProductImage[];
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
          "id, title, slug, description, brand, condition, price_amount, currency, price_type, availability_status, location_text, seller_profiles!inner(business_name, slug, location_text, public_contact_url), categories!inner(name, slug), product_images(storage_path, alt_text, display_order)",
        )
        .eq("listing_status", "published")
        .order("published_at", { ascending: false })
        .limit(24);

      if (searchTerm) query = query.ilike("title", `%${searchTerm}%`);
      if (categorySlug) query = query.eq("categories.slug", categorySlug);
      return query;
    })(),
  ]);

  if (categoriesResult.error) console.error("Sahihi category query failed:", categoriesResult.error.message);
  if (productsResult.error) console.error("Sahihi product query failed:", productsResult.error.message);

  const products = await Promise.all((productsResult.data ?? []).map(async (item) => {
    const rawImages = (item as typeof item & {
      product_images?: { storage_path: string; alt_text: string; display_order: number }[];
    }).product_images ?? [];
    const images = await Promise.all(rawImages
      .sort((a, b) => a.display_order - b.display_order)
      .map(async (photo) => {
        const { data, error } = await supabase.storage
          .from("product-images-private")
          .createSignedUrl(photo.storage_path, 1800);
        if (error || !data?.signedUrl) {
          console.error("Sahihi product image signing failed:", error?.message);
          return null;
        }
        return { url: data.signedUrl, alt_text: photo.alt_text, display_order: photo.display_order };
      }));
    type CatalogueRow = Omit<Product, "images"> & {
      product_images?: { storage_path: string; alt_text: string; display_order: number }[];
      seller_profiles: Product["seller_profiles"] | Product["seller_profiles"][];
      categories: Product["categories"] | Product["categories"][];
    };
    const row = item as unknown as CatalogueRow;
    return {
      id: row.id,
      title: row.title,
      slug: row.slug,
      description: row.description,
      brand: row.brand,
      condition: row.condition,
      price_amount: row.price_amount,
      currency: row.currency,
      price_type: row.price_type,
      availability_status: row.availability_status,
      location_text: row.location_text,
      seller_profiles: Array.isArray(row.seller_profiles) ? row.seller_profiles[0] : row.seller_profiles,
      categories: Array.isArray(row.categories) ? row.categories[0] : row.categories,
      images: images.filter((image): image is ProductImage => image !== null),
    };
  }));

  return {
    categories: (categoriesResult.data ?? []) as unknown as Category[],
    products,
    configured: true,
    hasError: Boolean(categoriesResult.error || productsResult.error),
  };
}
