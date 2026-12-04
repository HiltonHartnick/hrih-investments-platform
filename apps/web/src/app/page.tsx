import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "HRIH Investments | Business Consulting, Bookkeeping & Community Impact",
  description: "HRIH Investments provides practical business consulting, bookkeeping, financial management support and administration, alongside community and heritage initiatives."
};

const services = [
  ["Management consulting", "Practical guidance for business planning, operational improvement and informed management decisions."],
  ["Bookkeeping", "Structured financial records and dependable bookkeeping support for small and growing businesses."],
  ["Financial management support", "Cash-flow visibility, budgeting, management information and financial administration."],
  ["Business administration", "Administrative and organisational support for everyday business operations."],
  ["Secretarial services", "Professional meeting, correspondence and secretarial support within an agreed scope."],
  ["Marketing and digital marketing", "Marketing planning and digital support to help businesses communicate and grow."]
];

export default function HomePage() {
  return <main className="site-shell">
    <header className="topbar"><div className="container nav">
      <a className="brand" href="/" aria-label="HRIH Investments home"><strong>HRIH INVESTMENTS</strong><span>BUSINESS SUPPORT · MANAGEMENT · COMMUNITY IMPACT</span></a>
      <nav className="nav-links" aria-label="Main navigation"><a href="#services">Services</a><a href="/business-consulting">Business consulting</a><a href="/csi">CSI initiatives</a><a href="#contact">Contact</a></nav>
      <a className="button button-outline" href="/business-consulting">Explore services</a>
    </div></header>

    <section className="hero"><div className="container hero-grid">
      <div><div className="eyebrow">HRIH INVESTMENTS (PTY) LTD</div>
        <h1>Professional business support. <em>Purpose beyond business.</em></h1>
        <p className="lead">We help businesses build stronger management, financial and administrative foundations. We also develop community-focused initiatives that support indigenous heritage, knowledge preservation and inclusive local enterprise.</p>
        <div className="hero-actions"><a className="button button-gold" href="/business-consulting">Business services</a><a className="button button-outline" href="/csi">Explore our CSI initiatives</a></div>
      </div>
      <aside className="hero-note"><div className="eyebrow">Our approach</div><div className="big">Clarity.<br/>Integrity.<br/>Lasting value.</div><p>Professional support, responsible governance and practical outcomes.</p></aside>
    </div></section>

    <section className="trust-strip"><div className="container trust-items"><span>Swellendam · Overberg · Western Cape</span><span>Management and bookkeeping support</span><span>Community and heritage initiatives</span></div></section>

    <section id="services" className="section"><div className="container">
      <div className="section-heading"><div className="eyebrow">Professional services</div><h2>Practical support for business owners.</h2><p>Services are scoped to the needs of each client, with deliverables, responsibilities and fees agreed before work begins.</p></div>
      <div className="services-grid">{services.map(([title,description],i)=><article className="service-card" key={title}><div className="index">0{i+1} / HRIH SERVICES</div><h3>{title}</h3><p>{description}</p></article>)}</div>
      <p style={{marginTop:28}}><a className="text-link" href="/business-consulting">View business consulting services →</a></p>
    </div></section>

    <section className="section" style={{background:"#0a111c"}}><div className="container split">
      <div><div className="eyebrow">Corporate social investment</div><h2>Preserving heritage. Supporting communities. Creating opportunity.</h2><p className="lead" style={{fontSize:16}}>HRIH is developing CSI initiatives through Alexandria and SME Forum × Swellendam Sakekamer, with a focus on indigenous heritage, community knowledge, education and local enterprise development.</p><a className="text-link" href="/csi">Discover the HRIH CSI programme →</a></div>
      <div className="feature-panel"><div className="eyebrow">Our programme pathways</div><ul className="feature-list"><li>Alexandria — research, heritage, archives and publishing.</li><li>SME Forum × Swellendam Sakekamer — local enterprise and networking.</li><li>International indigenous dialogue — community-led and invitation-based.</li><li>Responsible partnerships, consent and transparent reporting.</li></ul></div>
    </div></section>

    <section id="contact" className="cta"><div className="container cta-inner"><div><div className="eyebrow">Contact HRIH Investments</div><h2>Let's discuss what your business or organisation needs.</h2><p>For business enquiries, service proposals or CSI programme discussions, contact our team.</p><a className="text-link" href="mailto:info@hrihinvestments.net.za">info@hrihinvestments.net.za</a></div><a className="button button-gold" href="/business-consulting">Request a consultation</a></div></section>

    <footer className="footer"><div className="container footer-inner"><div>© {new Date().getFullYear()} HRIH Investments (Pty) Ltd. All rights reserved.</div><div>HRIH is not VAT registered. No VAT is charged.</div></div><div className="container" style={{marginTop:14}}>HRIH provides management consulting, bookkeeping, financial management support, business administration, secretarial services and marketing services. HRIH does not provide investment, cryptocurrency trading or mining services, audit or assurance services, or regulated financial product advice.</div></footer>
  </main>;
}
