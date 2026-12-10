import Link from "next/link";
import type { Metadata } from "next";
import { signIn } from "@/app/auth/actions";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = { title: "Sign in" };

const messages: Record<string, string> = {
  missing: "Enter your email address and password.",
  credentials: "Those sign-in details were not accepted. Check them and try again.",
  callback: "That sign-in link could not be confirmed. Request a new one.",
  configuration: "Account access is temporarily unavailable.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="page-shell">
      <SiteHeader />
      <section className="content-section narrow-content">
        <p className="eyebrow">WELCOME BACK</p>
        <h1 className="page-title">Sign in to Sahihi.</h1>
        <p className="section-intro">Access your seller workspace and manage your business listings.</p>
        {error && messages[error] ? <p className="notice" role="alert">{messages[error]}</p> : null}
        <form className="auth-form" action={signIn}>
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required />
          <button className="primary-link auth-submit" type="submit">Sign in</button>
        </form>
        <p className="section-intro auth-alternative">New to Sahihi? <Link href="/register">Create an account</Link>.</p>
      </section>
      <SiteFooter />
    </main>
  );
}
