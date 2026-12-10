import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "About Sahihi",
  description: "Learn what Sahihi is being built to do.",
};

export default function AboutPage() {
  return (
    <main className="page-shell">
      <SiteHeader />
      <section className="content-section narrow-content">
        <p className="eyebrow">ABOUT SAHIHI</p>
        <h1 className="page-title">A clearer way to discover.</h1>
        <p className="section-intro">
          Sahihi is being built to help people discover products, understand the
          information sellers provide, and make more informed choices.
        </p>
        <div className="principle-list">
          <section>
            <h2>Clear information</h2>
            <p>Product details should be understandable, useful and presented honestly.</p>
          </section>
          <section>
            <h2>Seller transparency</h2>
            <p>Shoppers should be able to see who is offering a product and what is known about the listing.</p>
          </section>
          <section>
            <h2>Informed decisions</h2>
            <p>Sahihi aims to make discovery easier without making promises it cannot yet guarantee.</p>
          </section>
        </div>
        <p className="notice">
          Sahihi is under development. Listings, seller tools and any trust or
          verification processes will be introduced only when the supporting
          systems are ready.
        </p>
        <Link className="text-link" href="/discover">Explore the discovery page ↗</Link>
      </section>
      <SiteFooter />
    </main>
  );
}
