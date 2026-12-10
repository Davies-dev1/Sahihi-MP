import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Discover products",
  description: "Explore products and sellers on Sahihi.",
};

const categories = [
  { name: "Electronics", description: "Phones, computers and everyday tech" },
  { name: "Fashion", description: "Clothing, shoes and accessories" },
  { name: "Home & living", description: "Useful finds for your space" },
  { name: "Beauty & personal care", description: "Everyday care and essentials" },
  { name: "Sports & outdoors", description: "Equipment and active living" },
  { name: "More categories", description: "Explore more kinds of products" },
];

type DiscoverPageProps = {
  searchParams: Promise<{ q?: string; category?: string }>;
};

export default async function DiscoverPage({ searchParams }: DiscoverPageProps) {
  const { q = "", category = "" } = await searchParams;
  const searchTerm = q.trim();

  return (
    <main className="page-shell">
      <SiteHeader />
      <section className="content-section" aria-labelledby="discover-title">
        <p className="eyebrow">EXPLORE SAHIHI</p>
        <h1 className="page-title" id="discover-title">Find your next good find.</h1>
        <p className="section-intro">
          Explore product categories and, as listings become available, compare
          the details sellers provide before deciding what to do next.
        </p>

        <form className="search-form" action="/discover" method="get" role="search">
          <label htmlFor="product-search">What are you looking for?</label>
          <div className="search-controls">
            <input
              id="product-search"
              name="q"
              type="search"
              placeholder="Try a product or category"
              defaultValue={searchTerm}
            />
            <button type="submit">Search</button>
          </div>
        </form>

        {category ? (
          <p className="search-feedback" role="status">
            Category selected: {category}. Live category listings are not available yet.
          </p>
        ) : null}

        {searchTerm ? (
          <p className="search-feedback" role="status">
            Search is ready for “{searchTerm}”. Product listings are not connected yet.
          </p>
        ) : null}

        <div className="section-heading-row">
          <div>
            <p className="eyebrow">START EXPLORING</p>
            <h2>Browse categories</h2>
          </div>
          <span className="subtle-label">A growing marketplace</span>
        </div>

        <div className="category-grid">
          {categories.map((category, index) => (
            <Link
              className="category-card"
              href={`/discover?category=${encodeURIComponent(category.name)}`}
              key={category.name}
            >
              <span className="category-number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="category-name">{category.name}</span>
              <span className="category-description">{category.description}</span>
              <span className="category-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>

        <section className="empty-listings" aria-labelledby="listings-title">
          <p className="eyebrow">PRODUCT LISTINGS</p>
          <h2 id="listings-title">The catalogue is being prepared.</h2>
          <p>
            We are building the seller and product systems first. No live products
            or stock availability are being advertised here yet.
          </p>
        </section>
      </section>
      <SiteFooter />
    </main>
  );
}
