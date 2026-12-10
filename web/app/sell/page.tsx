import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Sell on Sahihi",
  description: "Apply to present your business on Sahihi.",
};

export default function SellPage() {
  return (
    <main className="page-shell">
      <SiteHeader />
      <section className="content-section narrow-content">
        <p className="eyebrow">FOR SELLERS</p>
        <h1 className="page-title">Give your products a clearer place to be found.</h1>
        <p className="section-intro">Sahihi helps shoppers discover products and understand the information sellers provide.</p>
        <div className="principle-list">
          <section><h2>1. Create an account</h2><p>Register with an email address and confirm it if email confirmation is enabled.</p></section>
          <section><h2>2. Apply as a seller</h2><p>Share basic business details. Every application begins as pending review.</p></section>
          <section><h2>3. Prepare product listings</h2><p>After approval, you will be able to prepare product listings for review before they become public.</p></section>
        </div>
        <p className="notice">Seller applications are available to signed-in users. Approved sellers can submit product listings for review before publication.</p>
        <div className="hero-actions">
          <Link className="primary-link" href="/register">Create an account</Link>
          <Link className="secondary-link" href="/login">Sign in</Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
