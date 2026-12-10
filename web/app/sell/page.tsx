import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Sell on Sahihi",
  description: "Learn how seller onboarding will work on Sahihi.",
};

export default function SellPage() {
  return (
    <main className="page-shell">
      <SiteHeader />
      <section className="content-section narrow-content">
        <p className="eyebrow">FOR SELLERS</p>
        <h1 className="page-title">Give your products a clearer place to be found.</h1>
        <p className="section-intro">
          Sahihi is building a product discovery space where sellers can present
          clear product information and shoppers can make more informed choices.
        </p>
        <div className="principle-list">
          <section><h2>1. Create an account</h2><p>Register with an email address and confirm your email.</p></section>
          <section><h2>2. Apply as a seller</h2><p>Provide your business details. Seller applications will be reviewed before public listing.</p></section>
          <section><h2>3. Submit products</h2><p>Once approved, you will be able to prepare product listings for review.</p></section>
        </div>
        <p className="notice">Seller applications and product submission are not open yet. We are completing the secure workflow before accepting real business information.</p>
        <div className="hero-actions">
          <Link className="primary-link" href="/register">Create an account</Link>
          <Link className="secondary-link" href="/login">Sign in</Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
