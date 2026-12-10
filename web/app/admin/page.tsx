import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { createAuthServerClient } from "@/lib/supabase/server-auth";
import { reviewProductListing, reviewSellerApplication, signOut } from "@/app/auth/actions";

export const metadata: Metadata = { title: "Administration" };

type SellerApplication = {
  seller_id: string;
  business_name: string;
  description: string | null;
  location_text: string | null;
  public_contact_url: string | null;
  submitted_at: string;
};

type ProductListing = {
  product_id: string;
  title: string;
  description: string | null;
  brand: string | null;
  price_amount: number | null;
  currency: string;
  condition: string;
  availability_status: string;
  location_text: string | null;
  created_at: string;
  seller_id: string;
  business_name: string;
  category_name: string;
};

type AdminPageProps = {
  searchParams: Promise<{ error?: string; updated?: string }>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const supabase = await createAuthServerClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");

  const [sellerResult, productResult, params] = await Promise.all([
    supabase.rpc("get_pending_seller_applications"),
    supabase.rpc("get_pending_product_listings"),
    searchParams,
  ]);

  const sellers = (sellerResult.data ?? []) as unknown as SellerApplication[];
  const products = (productResult.data ?? []) as unknown as ProductListing[];
  const isForbidden = sellerResult.error?.code === "42501" || productResult.error?.code === "42501";
  const loadFailed = Boolean(sellerResult.error || productResult.error) && !isForbidden;

  return (
    <main className="page-shell">
      <SiteHeader />
      <section className="content-section">
        <p className="eyebrow">SAHIHI OPERATIONS</p>
        <h1 className="page-title">Review before publishing.</h1>
        <p className="section-intro">This workspace is restricted to administrators. Every decision is checked again by the database.</p>
        {isForbidden && <p className="notice" role="alert">This account does not have administrator access.</p>}
        {loadFailed && <p className="notice" role="alert">The review queues could not be loaded. Please try again later.</p>}
        {params.updated && <p className="notice" role="status">The {params.updated === "seller" ? "seller application" : "product listing"} review was recorded.</p>}
        {params.error === "review" && <p className="notice" role="alert">That item could not be reviewed. It may already have been handled.</p>}
        {params.error === "invalid" && <p className="notice" role="alert">The review request was invalid.</p>}
        {params.error === "forbidden" && <p className="notice" role="alert">Administrator access is required for that action.</p>}

        {!isForbidden && !loadFailed && (
          <>
            <section className="moderation-section" aria-labelledby="seller-queue-title">
              <div className="section-heading-row">
                <h2 id="seller-queue-title">Seller applications</h2>
                <p className="subtle-label">{sellers.length} awaiting review</p>
              </div>
              {sellers.length === 0 ? <p className="empty-listings">No seller applications are waiting.</p> : (
                <div className="moderation-list">
                  {sellers.map((seller) => (
                    <article className="moderation-card" key={seller.seller_id}>
                      <h3>{seller.business_name}</h3>
                      <p>{seller.description || "No business description supplied."}</p>
                      <dl className="product-details">
                        <div><dt>Location</dt><dd>{seller.location_text || "Not provided"}</dd></div>
                        <div><dt>Contact</dt><dd>{seller.public_contact_url ? <a href={seller.public_contact_url} target="_blank" rel="noreferrer">Open business link</a> : "Not provided"}</dd></div>
                        <div><dt>Submitted</dt><dd>{new Date(seller.submitted_at).toLocaleDateString("en-KE")}</dd></div>
                      </dl>
                      <div className="moderation-actions">
                        <form action={reviewSellerApplication}>
                          <input type="hidden" name="seller_id" value={seller.seller_id} />
                          <input type="hidden" name="decision" value="approve" />
                          <button className="primary-link" type="submit">Approve seller</button>
                        </form>
                        <form action={reviewSellerApplication}>
                          <input type="hidden" name="seller_id" value={seller.seller_id} />
                          <input type="hidden" name="decision" value="reject" />
                          <button className="secondary-link" type="submit">Reject application</button>
                        </form>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="moderation-section" aria-labelledby="product-queue-title">
              <div className="section-heading-row">
                <h2 id="product-queue-title">Product listings</h2>
                <p className="subtle-label">{products.length} awaiting review</p>
              </div>
              {products.length === 0 ? <p className="empty-listings">No product listings are waiting.</p> : (
                <div className="moderation-list">
                  {products.map((product) => (
                    <article className="moderation-card" key={product.product_id}>
                      <p className="product-category">{product.category_name}</p>
                      <h3>{product.title}</h3>
                      <p>{product.description || "No description supplied."}</p>
                      <dl className="product-details">
                        <div><dt>Seller</dt><dd>{product.business_name}</dd></div>
                        <div><dt>Brand</dt><dd>{product.brand || "Not provided"}</dd></div>
                        <div><dt>Price</dt><dd>{product.price_amount === null ? "Not listed" : new Intl.NumberFormat("en-KE", { style: "currency", currency: product.currency }).format(product.price_amount)}</dd></div>
                        <div><dt>Condition</dt><dd>{product.condition.replaceAll("_", " ")}</dd></div>
                        <div><dt>Availability</dt><dd>{product.availability_status.replaceAll("_", " ")}</dd></div>
                        <div><dt>Location</dt><dd>{product.location_text || "Not provided"}</dd></div>
                      </dl>
                      <div className="moderation-actions">
                        <form action={reviewProductListing}>
                          <input type="hidden" name="product_id" value={product.product_id} />
                          <input type="hidden" name="decision" value="approve" />
                          <button className="primary-link" type="submit">Approve and publish</button>
                        </form>
                        <form action={reviewProductListing}>
                          <input type="hidden" name="product_id" value={product.product_id} />
                          <input type="hidden" name="decision" value="reject" />
                          <button className="secondary-link" type="submit">Reject listing</button>
                        </form>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
        <form action={signOut}><button className="secondary-link auth-submit" type="submit">Sign out</button></form>
      </section>
      <SiteFooter />
    </main>
  );
}
