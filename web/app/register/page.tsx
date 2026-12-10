import Link from "next/link";
import type { Metadata } from "next";
import { signUp } from "@/app/auth/actions";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string; check_email?: string }> }) {
  const { error, check_email } = await searchParams;
  return (
    <main className="page-shell">
      <SiteHeader />
      <section className="content-section narrow-content">
        <p className="eyebrow">JOIN SAHIHI</p>
        <h1 className="page-title">Create your account.</h1>
        <p className="section-intro">Start with an account. You can apply to list products as a seller after signing in.</p>
        {check_email ? <p className="notice" role="status">Check your email for the confirmation link. You may need to check your spam folder.</p> : null}
        {error === "invalid" ? <p className="notice" role="alert">Enter a valid email and a password with at least 10 characters.</p> : null}
        {error === "signup" ? <p className="notice" role="alert">We could not create that account. The email may already be registered, or the request may need another try.</p> : null}
        <form className="auth-form" action={signUp}>
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" minLength={10} required aria-describedby="password-help" />
          <p id="password-help" className="field-help">Use at least 10 characters. Do not reuse a password from another site.</p>
          <button className="primary-link auth-submit" type="submit">Create account</button>
        </form>
        <p className="section-intro auth-alternative">Already registered? <Link href="/login">Sign in</Link>.</p>
      </section>
      <SiteFooter />
    </main>
  );
}
