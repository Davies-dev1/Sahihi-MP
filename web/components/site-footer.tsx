import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <span>© {new Date().getFullYear()} Sahihi</span>
      <nav aria-label="Footer navigation">
        <Link href="/about">About</Link>
        <Link href="/safety">Shopping safely</Link>
      </nav>
      <span>Good finds. Clear details. More confidence.</span>
    </footer>
  );
}
