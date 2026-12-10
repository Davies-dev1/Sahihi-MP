import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { applyAsSeller, signOut } from "@/app/auth/actions";
import { createAuthServerClient } from "@/lib/supabase/server-auth";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = { title: "Seller workspace" };
type SellerPageProps = { searchParams: Promise<{ error?: string; submitted?: string; product_submitted?: string }> };
const errorMessages: Record<string, string> = {
  business_name: "Enter a business name between 2 and 80 characters.",
  field_length: "One or more fields are longer than allowed.",
  contact_url: "Enter a full contact link starting with https:// or http://.",
  already_applied: "An application or seller account already exists for this account.",
  application_failed: "We could not submit your application. Please try again.",\n  not_approved: "Your seller account must be approved before you can submit products.",
};

export default async function SellerPage({ searchParams }: SellerPageProps) {
  const supabase = await createAuthServerClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");
  const params = await searchParams;
  const { data: applications, error } = await supabase.rpc("get_my_seller_application");
  const application = applications?.[0];

  return (
    <main className="page-shell">
      <SiteHeader />
      <section className="content-section narrow-content">
        <p className="eyebrow">SELLER WORKSPACE</p>
        <h1 className="page-title">Your business, clearly presented.</h1>
        <p className="section-intro">Signed in as {String(claims.claims.email || "your Sahihi account")}.</p>
        {params.submitted === "1" && <p className="notice" role="status">Your application has been submitted for review.</p>}\n        {params.product_submitted === "1" && <p className="notice" role="status">Your product listing has been submitted for review. It is not public yet.</p>}
        {params.error && <p className="notice" role="alert">{errorMessages[params.error] || "Something went wrong. Please try again."}</p>}
        {error && <p className="notice" role="alert">We could not load your seller application status. Refresh this page to try again.</p>}
        {application ? (
          <section className="principle-list">
            <h2>Seller application status</h2>
            <p><strong>{application.business_name}</strong></p>
            <p>Status: <strong>{application.application_status === "pending_review" ? "Pending review" : application.application_status}</strong></p>
            {application.location_text && <p>Location: {application.location_text}</p>}
            {application.application_status === "active" ? (\n              <div className="hero-actions"><Link className="primary-link" href="/seller/products/new">Submit a product listing</Link></div>\n            ) : (\n              <p className="section-intro">Seller tools will become available after review and approval. Applying does not guarantee approval.</p>\n            )}
          </section>
        ) : (
          <section>
            <h2>Apply to sell on Sahihi</h2>
            <p className="section-intro">Tell us about your business. Your application remains private while it is reviewed.</p>
            <form action={applyAsSeller} className="auth-form">
              <label htmlFor="business_name">Business name</label>
              <input id="business_name" name="business_name" required minLength={2} maxLength={80} autoComplete="organization" />
              <label htmlFor="description">What does your business offer? (optional)</label>
              <textarea id="description" name="description" rows={4} maxLength={500} />
              <label htmlFor="location_text">Business location (optional)</label>
              <input id="location_text" name="location_text" maxLength={120} placeholder="For example, Westlands, Nairobi" autoComplete="address-level2" />
              <label htmlFor="public_contact_url">Public business contact link (optional)</label>
              <input id="public_contact_url" name="public_contact_url" type="url" maxLength={500} placeholder="https://..." />
              <button className="primary-link auth-submit" type="submit">Submit seller application</button>
            </form>
            <p className="notice">Applications start as pending review. This does not publish a seller profile or allow product listings.</p>
          </section>
        )}
        <form action={signOut}><button className="secondary-link auth-submit" type="submit">Sign out</button></form>
        <p><Link className="text-link" href="/discover">Return to product discovery</Link></p>
      </section>
      <SiteFooter />
    </main>
  );
}
