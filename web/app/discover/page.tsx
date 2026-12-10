import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCatalogue } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Discover products",
  description: "Explore products and sellers on Sahihi.",
};

type DiscoverPageProps = {
  searchParams: Promise<{ q?: string; category?: string }>;
};

function formatPrice(product: {
  price_amount: number | null;
  currency: string;
  price_type: string;
}) {
  if (product.price_type === "on_request") return "Ask seller for price";
  if (product.price_type === "not_listed" || product.price_amount === null) {
    return "Price not provided";
  }

  const amount = new Intl.NumberFormat("en-KE", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(product.price_amount);

  const prefix = product.price_type === "from" ? "From " : "";
  return `${prefix}${product.currency.trim()} ${amount}`;
}

export default async function DiscoverPage({ searchParams }: DiscoverPageProps) {
  const { q = "", category = "" } = await searchParams;
  const searchTerm = q.trim().slice(0, 80);
  const categorySlug = category.trim().slice(0, 80);
  const { categories, products, configured, hasError } = await getCatalogue({
    searchTerm,
    categorySlug,
  });
  const selectedCategory = categories.find((item) => item.slug === categorySlug);

  return (
    <main className="page-shell">
      <SiteHeader />
      <section className="content-section" aria-labelledby="discover-title">
        <p className="eyebrow">EXPLORE SAHIHI</p>
        <h1 className="page-title" id="discover-title">Find your next good find.</h1>
        <p className="section-intro">
          Explore products from listed sellers. Check the details and confirm price
          and availability with the seller before making a decision.
        </p>

        <form className="search-form" action="/discover" method="get" role="search">
          <label htmlFor="product-search">Search product names</label>
          <div className="search-controls">
            <input
              id="product-search"
              name="q"
              type="search"
              maxLength={80}
              placeholder="Try a product name"
              defaultValue={searchTerm}
            />
            {categorySlug ? <input type="hidden" name="category" value={categorySlug} /> : null}
            <button type="submit">Search</button>
          </div>
        </form>

        {selectedCategory ? (
          <p className="search-feedback" role="status">
            Showing products in {selectedCategory.name}.
            {" "}<Link href="/discover">Clear category</Link>
          </p>
        ) : null}
        {searchTerm ? (
          <p className="search-feedback" role="status">
            Search results for “{searchTerm}”.
          </p>
        ) : null}

        {hasError ? (
          <p className="notice" role="alert">
            We could not load the catalogue just now. Please try again in a little while.
          </p>
        ) : null}

        <div className="section-heading-row">
          <div>
            <p className="eyebrow">START EXPLORING</p>
            <h2>Browse categories</h2>
          </div>
          <span className="subtle-label">{categories.length} active categories</span>
        </div>

        {hasError ? null : categories.length > 0 ? (
          <div className="category-grid">
            {categories.map((item, index) => (
              <Link
                className="category-card"
                href={`/discover?category=${encodeURIComponent(item.slug)}`}
                key={item.id}
                aria-current={categorySlug === item.slug ? "page" : undefined}
              >
                <span className="category-number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="category-name">{item.name}</span>
                <span className="category-description">
                  {item.description || "Explore products in this category."}
                </span>
                <span className="category-arrow" aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="notice">
            Categories are being prepared. Please check back soon.
          </p>
        )}

        <section className="catalogue-section" aria-labelledby="listings-title">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">PRODUCT LISTINGS</p>
              <h2 id="listings-title">Recently published</h2>
            </div>
            <span className="subtle-label">{products.length} products shown</span>
          </div>

          {!configured ? (
            <p className="notice">
              The catalogue connection is not configured yet. Add the Supabase
              project URL and publishable key to the web app environment to load listings.
            </p>
          ) : hasError ? null : products.length > 0 ? (
            <div className="product-grid">
              {products.map((product) => (
                <article className="product-card" key={product.id}>
                  {product.images[0] ? (
                    <Image
                      className="product-image"
                      src={product.images[0].url}
                      alt={product.images[0].alt_text}
                      width={800}
                      height={600}
                      sizes="(max-width: 700px) 100vw, 33vw"
                    />
                  ) : null}
                  <p className="product-category">{product.categories.name}</p>
                  <h3>{product.title}</h3>
                  {product.brand ? <p className="product-brand">{product.brand}</p> : null}
                  <p className="product-price">{formatPrice(product)}</p>
                  <p className="product-description">
                    {product.description || "The seller has not added a description."}
                  </p>
                  <dl className="product-details">
                    <div><dt>Condition</dt><dd>{product.condition.replaceAll("_", " ")}</dd></div>
                    <div><dt>Availability</dt><dd>{product.availability_status === "available" ? "Listed as available — confirm with seller" : product.availability_status === "out_of_stock" ? "Listed as out of stock" : "Not confirmed"}</dd></div>
                    <div><dt>Seller</dt><dd>{product.seller_profiles.business_name}</dd></div>
                    {(product.location_text || product.seller_profiles.location_text) ? (
                      <div><dt>Location</dt><dd>{product.location_text || product.seller_profiles.location_text}</dd></div>
                    ) : null}
                  </dl>
                  {product.seller_profiles.public_contact_url ? (
                    <p className="product-contact">
                      <a href={product.seller_profiles.public_contact_url} target="_blank" rel="noopener noreferrer">
                        Contact seller <span aria-hidden="true">↗</span>
                      </a>
                    </p>
                  ) : (
                    <p className="product-contact-unavailable">Seller contact link not provided.</p>
                  )}
                  <p className="product-disclaimer">
                    Details are provided by the seller. Confirm current price and availability directly.
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-listings">
              <h2>No published products yet.</h2>
              <p>
                {searchTerm || categorySlug
                  ? "Try another product name or browse a different category."
                  : "The catalogue is ready for its first approved seller listings. No products or stock availability are being advertised yet."}
              </p>
              {(searchTerm || categorySlug) ? <Link className="text-link" href="/discover">View all listings</Link> : null}
            </div>
          )}
        </section>
      </section>
      <SiteFooter />
    </main>
  );
}
