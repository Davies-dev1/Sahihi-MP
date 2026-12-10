import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { signOut } from "@/app/auth/actions";
import { createAuthServerClient } from "@/lib/supabase/server-auth";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = { title: "Seller workspace" };

export default async function SellerPage() {
  const supabase = await createAuthServerClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");

  return (
    <main className="page-shell">
      <SiteHeader />
      <section className="content-section narrow-content">
        <p className="eyebrow">SELLER WORKSPACE</p>
        <h1 className="page-title">Your next step starts here.</h1>
        <p className="section-intro">You are signed in. Seller applications and product submissions are the next part of the build.</p>
        <p className="notice">An account is not seller approval. Sahihi will review seller applications before a business profile or product listing becomes public.</p>
        <p className="section-intro">Signed-in account: {String(claims.claims.email || "Email not available")}</p>
        <form action={signOut}><button className="secondary-link auth-submit" type="submit">Sign out</button></form>
        <p><Link className="text-link" href="/discover">Return to product discovery</Link></p>
      </section>
      <SiteFooter />
    </main>
  );
}
