import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { submitProductListing } from "@/app/auth/actions";
import { createAuthServerClient } from "@/lib/supabase/server-auth";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = { title: "Submit a product listing" };

type PageProps = { searchParams: Promise<{ error?: string }> };
type SellerApplication = {
  business_name: string;
  application_status: string;
  location_text: string | null;
  submitted_at: string;
};

const errorMessages: Record<string, string> = {
  details: "Enter a product title and choose a category.",
  length: "One or more fields are longer than allowed.",
  price: "Enter a valid price of zero or more, or leave it blank.",
  submission: "We could not submit this listing. Check your details and try again.",
  image_count: "Choose no more than six product photos.",
  image_description: "The photo description must be 200 characters or fewer.",
  image_type: "Use JPEG, PNG or WebP photos, each no larger than 5 MB.",
  image_upload: "The listing was created, but we could not save every photo. Please try submitting the listing again without photos or contact support.",
};

export default async function NewProductPage({ searchParams }: PageProps) {
  const supabase = await createAuthServerClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");

  const [{ data: applications, error: applicationError }, { data: categories, error: categoryError }] = await Promise.all([
    supabase.rpc("get_my_seller_application").maybeSingle().overrideTypes<SellerApplication | null, { merge: false }>(),
    supabase.from("categories").select("id,name").eq("is_active", true).order("display_order"),
  ]);

  if (applicationError) {
    return (
      <main className="page-shell">
        <SiteHeader />
        <section className="content-section narrow-content">
          <h1 className="page-title">Seller status unavailable</h1>
          <p className="notice" role="alert">We could not verify your seller approval. Please return to your seller workspace and try again.</p>
          <p><Link className="text-link" href="/seller">Back to seller workspace</Link></p>
        </section>
        <SiteFooter />
      </main>
    );
  }

  const application = applications;
  if (!application || application.application_status !== "active") redirect("/seller");
  const params = await searchParams;

  return (
    <main className="page-shell">
      <SiteHeader />
      <section className="content-section narrow-content">
        <p className="eyebrow">SELLER WORKSPACE</p>
        <h1 className="page-title">Submit a product for review.</h1>
        <p className="section-intro">Your listing will remain private until Sahihi reviews and approves it. Use accurate details and only claim availability you can support.</p>
        {params.error && <p className="notice" role="alert">{errorMessages[params.error] || "Something went wrong. Please try again."}</p>}
        {categoryError && <p className="notice" role="alert">Product categories could not be loaded. Please try again later.</p>}
        {!categoryError && (
          <form action={submitProductListing} className="auth-form" encType="multipart/form-data">
            <label htmlFor="title">Product name</label>
            <input id="title" name="title" required minLength={3} maxLength={120} />
            <label htmlFor="category_id">Category</label>
            <select id="category_id" name="category_id" required defaultValue="">
              <option value="" disabled>Select a category</option>
              {(categories ?? []).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
            <label htmlFor="description">Product details (optional)</label>
            <textarea id="description" name="description" rows={5} maxLength={2000} />
            <label htmlFor="brand">Brand (optional)</label>
            <input id="brand" name="brand" maxLength={80} />
            <label htmlFor="condition">Condition</label>
            <select id="condition" name="condition" defaultValue="new">
              <option value="new">New</option>
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
              <option value="not_specified">Not specified</option>
            </select>
            <label htmlFor="price_amount">Price in KES (optional)</label>
            <input id="price_amount" name="price_amount" type="number" min="0" step="0.01" inputMode="decimal" />
            <label htmlFor="price_type">Price display</label>
            <select id="price_type" name="price_type" defaultValue="fixed">
              <option value="fixed">Fixed price</option>
              <option value="from">Price from</option>
              <option value="on_request">Price on request</option>
              <option value="not_listed">Do not display a price</option>
            </select>
            <label htmlFor="availability_status">Availability</label>
            <select id="availability_status" name="availability_status" defaultValue="not_confirmed">
              <option value="not_confirmed">Not confirmed</option>
              <option value="available">Available</option>
              <option value="out_of_stock">Out of stock</option>
            </select>
            <label htmlFor="location_text">Product location (optional)</label>
            <input id="location_text" name="location_text" maxLength={120} placeholder="For example, Westlands, Nairobi" />
            <label htmlFor="product_images">Product photos (optional, up to six)</label>
            <input id="product_images" name="product_images" type="file" accept="image/jpeg,image/png,image/webp" multiple />
            <p className="field-help">JPEG, PNG or WebP. Maximum 5 MB per photo. Clear photos help shoppers understand the product.</p>
            <label htmlFor="image_alt_text">Photo description (optional)</label>
            <input id="image_alt_text" name="image_alt_text" maxLength={200} placeholder="Describe what the photos show" />
            <button className="primary-link auth-submit" type="submit">Submit for review</button>
          </form>
        )}
        <p className="notice">Submitting a listing does not guarantee publication. Sahihi does not process payments or arrange delivery at this stage.</p>
        <p><Link className="text-link" href="/seller">Back to seller workspace</Link></p>
      </section>
      <SiteFooter />
    </main>
  );
}
