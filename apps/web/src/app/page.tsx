const offerings = [
  {
    number: "01",
    title: "Digital marketplace",
    description: "Discover digital resources and licensed products across business, learning and creative categories.",
    href: "/catalogue",
    action: "Browse catalogue",
  },
  {
    number: "02",
    title: "Membership",
    description: "A central place for membership information, account access and member benefits.",
    href: "/membership",
    action: "Explore membership",
  },
  {
    number: "03",
    title: "Business support",
    description: "Connect with HRIH services spanning management consulting, bookkeeping and business administration.",
    href: "https://www.hrihinvestments.net.za",
    action: "Visit HRIH",
  },
];

export default function HomePage() {
  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="HRIH Marketplace home">
          <span className="wordmark-mark">H</span>
          <span>HRIH <small>MARKETPLACE</small></span>
        </a>
        <nav aria-label="Main navigation">
          <a href="/catalogue">Catalogue</a>
          <a href="/membership">Membership</a>
          <a className="nav-cta" href="https://www.hrihinvestments.net.za">HRIH Investments ↗</a>
        </nav>
      </header>

      <section className="hero">
        <div className="eyebrow"><span /> HRIH DIGITAL COMMERCE</div>
        <h1>Ideas, resources<br />and <em>opportunity.</em></h1>
        <p className="hero-copy">A growing destination for digital resources, licensed products and business support — brought together by HRIH Investments.</p>
        <div className="hero-actions">
          <a className="button button-gold" href="/catalogue">Explore the marketplace <span>↗</span></a>
          <a className="text-link" href="/membership">Discover membership <span>→</span></a>
        </div>
        <div className="hero-foot"><span>CURATED DIGITAL RESOURCES</span><span>BUILT FOR AMBITION</span><span>ROOTED IN SOUTH AFRICA</span></div>
      </section>

      <section className="offerings" aria-labelledby="offerings-title">
        <div className="section-intro">
          <div className="eyebrow">THE HRIH ECOSYSTEM</div>
          <h2 id="offerings-title">One destination.<br /><em>More ways forward.</em></h2>
        </div>
        <div className="offering-list">
          {offerings.map((item) => (
            <article className="offering" key={item.number}>
              <span className="offering-number">{item.number}</span>
              <div><h3>{item.title}</h3><p>{item.description}</p></div>
              <a href={item.href} aria-label={item.action}>{item.action} <span>↗</span></a>
            </article>
          ))}
        </div>
      </section>

      <section className="closing" id="membership">
        <div className="eyebrow">THE NEXT CHAPTER</div>
        <h2>Build with<br /><em>possibility.</em></h2>
        <p>Our marketplace experience is being brought online in stages. Catalogue listings and account features will appear as they are verified and connected.</p>
        <a className="button button-outline" href="/membership">Membership information <span>→</span></a>
      </section>

      <footer className="site-footer">
        <a className="wordmark" href="/"><span className="wordmark-mark">H</span><span>HRIH <small>MARKETPLACE</small></span></a>
        <span>© {new Date().getFullYear()} HRIH Investments. All rights reserved.</span>
        <a href="https://www.hrihinvestments.net.za">Corporate website ↗</a>
      </footer>
    </main>
  );
}
