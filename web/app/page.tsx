import Link from "next/link";

export default function HomePage() {
  return (
    <main className="page-shell">
      <header className="site-header">
        <Link className="wordmark" href="/" aria-label="Sahihi home">
          sahihi<span aria-hidden="true">.</span>
        </Link>
        <span className="header-note">A clearer way to discover</span>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <p className="eyebrow">MADE FOR DISCOVERY</p>
        <h1 id="hero-title">
          Good finds.
          <br />
          Clear details.
          <br />
          More confidence.
        </h1>
        <p className="hero-copy">
          Discover products, explore sellers and make more informed choices.
          Sahihi is being built for shoppers and businesses in Kenya, with a
          vision that reaches beyond borders.
        </p>
        <p className="status-note">
          <span className="status-dot" aria-hidden="true" />
          Building the next chapter of Sahihi
        </p>
      </section>

      <footer className="site-footer">
        <span>© {new Date().getFullYear()} Sahihi</span>
        <span>Built with clarity and care.</span>
      </footer>
    </main>
  );
}
