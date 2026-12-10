import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const highlights = [
  {
    number: "01",
    title: "Discover with purpose",
    description: "Explore products by category and find the details that matter to you.",
  },
  {
    number: "02",
    title: "Understand the offer",
    description: "See the information a seller provides before you decide what to do next.",
  },
  {
    number: "03",
    title: "Choose with confidence",
    description: "Take your time, ask questions and make informed decisions.",
  },
];

export default function HomePage() {
  return (
    <main className="page-shell">
      <SiteHeader />
      <section className="hero" aria-labelledby="hero-title">
        <p className="eyebrow">MADE FOR BETTER DISCOVERY</p>
        <h1 id="hero-title">
          Good finds.
          <br />
          Clear details.
          <br />
          More confidence.
        </h1>
        <p className="hero-copy">
          Discover products, explore sellers and make more informed choices.
          Sahihi is being built in Kenya, with a vision that reaches beyond borders.
        </p>
        <div className="hero-actions">
          <Link className="primary-link" href="/discover">Explore Sahihi</Link>
          <Link className="secondary-link" href="/about">What is Sahihi?</Link>
        </div>
        <p className="status-note">
          <span className="status-dot" aria-hidden="true" />
          A new way to discover is taking shape
        </p>
      </section>

      <section className="home-highlights" aria-labelledby="highlights-title">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">THE SAHIHI APPROACH</p>
            <h2 id="highlights-title">Discovery should feel clearer.</h2>
          </div>
          <p className="highlights-intro">
            Finding a product is only the beginning. Understanding the offer matters too.
          </p>
        </div>
        <div className="highlight-grid">
          {highlights.map((item) => (
            <article className="highlight-card" key={item.number}>
              <span className="category-number">{item.number}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
