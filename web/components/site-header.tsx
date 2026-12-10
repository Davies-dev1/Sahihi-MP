import Link from "next/link";

const navigation = [
  { href: "/discover", label: "Discover" },
  { href: "/sell", label: "Sell on Sahihi" },
  { href: "/about", label: "About Sahihi" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label="Sahihi home">
        sahihi<span aria-hidden="true">.</span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        {navigation.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
