import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Shopping safely",
  description: "Practical guidance for evaluating product listings and sellers.",
};

export default function SafetyPage() {
  return (
    <main className="page-shell">
      <SiteHeader />
      <section className="content-section narrow-content">
        <p className="eyebrow">SHOP WITH CARE</p>
        <h1 className="page-title">Take a moment to check the details.</h1>
        <p className="section-intro">
          Sahihi is being built to make product information easier to explore.
          Until platform protections are formally available, use your own checks
          before contacting a seller or making a purchase.
        </p>
        <div className="principle-list">
          <section>
            <h2>Review the product details</h2>
            <p>Check the description, condition, specifications, price and any important limitations. Ask the seller to clarify anything that is unclear.</p>
          </section>
          <section>
            <h2>Check the seller independently</h2>
            <p>Look for consistent business details and independent information. Be cautious if details change, pressure is applied, or an offer seems unusually good.</p>
          </section>
          <section>
            <h2>Be careful with payments</h2>
            <p>Understand the payment method and what recourse is available before sending money. Never share passwords, PINs or one-time verification codes.</p>
          </section>
          <section>
            <h2>Understand what Sahihi does today</h2>
            <p>Sahihi is currently a developing discovery platform. It does not process payments, arrange delivery or guarantee a seller, product, stock level or transaction.</p>
          </section>
        </div>
        <p className="notice">
          These are general precautions, not a guarantee of safety. The platform&apos;s
          reporting, moderation and seller-review processes are still being developed.
        </p>
      </section>
      <SiteFooter />
    </main>
  );
}
