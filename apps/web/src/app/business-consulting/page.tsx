import type { Metadata } from "next";

const contactEmail = "info@hrihinvestments.net.za";
const personalEmail = "hiltonhartnick@gmail.com";
const whatsappHref = "https://wa.me/27610776410?text=" + encodeURIComponent("Good day HRIH Investments, I would like to enquire about your business consulting and bookkeeping services.");
const subject = encodeURIComponent("Business consultation enquiry");
const body = encodeURIComponent(
  "Good day HRIH Investments,\n\nI would like to enquire about your business consulting and bookkeeping services.\n\nBusiness name:\nMy name:\nContact number:\nServices required:\nPreferred time to contact me:\n\nThank you."
);
const enquiryHref = `mailto:${contactEmail}?cc=${encodeURIComponent(personalEmail)}&subject=${subject}&body=${body}`;
const productEnquiryHref = (product: string) =>
  `mailto:${contactEmail}?cc=${encodeURIComponent(personalEmail)}&subject=${encodeURIComponent("PDF product enquiry: " + product)}&body=${encodeURIComponent("Good day HRIH Investments,\n\nI would like to register my interest in the " + product + ". Please notify me when the PDF is finalised and available.\n\nThank you.")}`;

export const metadata: Metadata = {
  title: "Business Consulting, Bookkeeping & SME Support",
  description:
    "Practical business consulting, bookkeeping, financial management and administration support for businesses in Swellendam, the Overberg and Western Cape.",
  alternates: { canonical: "/business-consulting" },
};

const services = [
  ["Management consulting", "Practical guidance to improve business operations, decision-making and performance."],
  ["Bookkeeping", "Organised financial records and dependable bookkeeping support for small and growing businesses."],
  ["Financial management", "Management information, cash-flow visibility, budgeting support and financial administration."],
  ["Business administration", "Administrative and secretarial support to help keep essential business processes organised."],
  ["Tax and compliance support", "Assistance coordinating tax administration, supporting records and relevant compliance processes."],
  ["Marketing and digital marketing", "Practical marketing planning and digital support to help businesses reach more customers."],
];

const pdfProducts = [
  { title: "SME Business Toolkit", price: "R249", description: "A practical collection of guidance and working resources to help small businesses organise planning, finances and day-to-day administration.", featured: true },
  { title: "Business Plan Builder", price: "R149", description: "A guided business-plan template to help entrepreneurs structure their idea, market, operations and financial assumptions." },
  { title: "12-Month Cash-Flow Planner", price: "R149", description: "A straightforward monthly cash-flow planning template for forecasting receipts, payments and funding needs." },
  { title: "Financial Statements Template Pack", price: "R199", description: "Illustrative profit-and-loss and balance-sheet templates for management and learning purposes; not audited financial statements." },
  { title: "Tender Readiness Toolkit", price: "R249", description: "A practical preparation checklist and document-organising guide for businesses pursuing tender opportunities." },
  { title: "Business Administration Pack", price: "R199", description: "Useful business administration checklists, record-keeping prompts and organisational templates." },
];

export default function BusinessConsultingPage() {
  return (
    <main className="site-shell">
      <header className="topbar">
        <div className="container nav">
          <a className="brand" href="https://hrihinvestments.net.za" aria-label="HRIH Investments home">
            <strong>HRIH INVESTMENTS</strong>
            <span>BUSINESS SUPPORT • MANAGEMENT • GROWTH</span>
          </a>
          <nav className="nav-links" aria-label="Main navigation">
            <a href="#services">Services</a>
            <a href="#pdf-products">PDF products</a>
            <a href="/free-resources">Free resources</a>
            <a href="#approach">How we work</a>
            <a href="#contact">Contact</a>
          </nav>
          <a className="button button-outline" href={enquiryHref}>Request a consultation</a>
        </div>
      </header>

      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow">Business consulting • Bookkeeping • SME support</div>
            <h1>Build a better-managed business. <em>Move forward with confidence.</em></h1>
            <p className="lead">
              Running a business takes more than a good idea. HRIH Investments helps entrepreneurs
              and established businesses bring structure to their finances, administration,
              planning and day-to-day decisions.
            </p>
            <div className="hero-actions">
              <a className="button button-gold" href={enquiryHref}>Request a business consultation</a>
              <a className="button button-outline" href="#services">Explore our services</a>
              <a className="button button-whatsapp" href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="Chat with HRIH Investments on WhatsApp">WhatsApp us</a>
            </div>
          </div>
          <aside className="hero-note">
            <div className="eyebrow">Practical support for business owners</div>
            <div className="big">Clarity.<br />Structure.<br />Momentum.</div>
            <p>Professional business support designed around the realities of running and growing an SME.</p>
          </aside>
        </div>
      </section>

      <section className="trust-strip">
        <div className="container trust-items">
          <span>Supporting entrepreneurs and established businesses</span>
          <span>Swellendam • Overberg • Western Cape</span>
          <span>Practical, client-focused professional services</span>
        </div>
      </section>

      <section className="section" id="services">
        <div className="container">
          <div className="section-heading">
            <div className="eyebrow">What we can help with</div>
            <h2>Business support under one roof.</h2>
            <p>Choose the support your business needs now, with room to expand the engagement as your business develops.</p>
          </div>
          <div className="services-grid">
            {services.map(([title, description], index) => (
              <article className="service-card" key={title}>
                <div className="index">0{index + 1} / HRIH SERVICES</div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section products-section" id="pdf-products">
        <div className="container">
          <div className="section-heading">
            <div className="eyebrow">HRIH digital resources</div>
            <h2>Practical tools for business owners.</h2>
            <p>Downloadable PDF guides and templates designed to help entrepreneurs plan, organise and manage their businesses. Prices shown are proposed launch prices.</p>
          </div>
          <div className="products-grid">
            {pdfProducts.map((product, index) => (
              <article className={product.featured ? "product-card product-featured" : "product-card"} key={product.title}>
                <div className="product-topline">
                  <span className="index">PDF RESOURCE / 0{index + 1}</span>
                  {product.featured ? <span className="product-tag">Featured</span> : null}
                </div>
                <h3>{product.title}</h3>
                <p>{product.description}</p>
                <div className="product-price">
                  <strong>{product.price}</strong>
                  <span>Proposed price</span>
                </div>
                <div className="product-status">In preparation · Not yet available for purchase</div>
                <a className="button button-outline product-interest" href={productEnquiryHref(product.title)}>Register your interest</a>
              </article>
            ))}
          </div>
          <p className="products-note">Product prices are indicative proposed prices and may be confirmed before release. Registering interest does not place an order or create a payment obligation. Final PDFs and secure checkout will be provided once each product is ready.</p>
          <div className="feature-panel" style={{ marginTop: 28 }}>
            <div className="eyebrow">Free SME tools and templates</div>
            <h3>Get practical help before you buy.</h3>
            <p>Explore our free cash-flow planner, monthly bookkeeping checklist and new-business readiness checklist. No sign-up required.</p>
            <a className="text-link" href="/free-resources">Browse free business resources →</a>
          </div>
        </div>
      </section>


      <section className="section bookkeeping-section" id="bookkeeping-pricing">
        <div className="container">
          <div className="section-heading">
            <div className="eyebrow">Monthly bookkeeping support</div>
            <h2>Clear service levels. Predictable monthly fees.</h2>
            <p>Starting packages for South African businesses. Final fees depend on transaction volume, account complexity, record quality and agreed reporting requirements.</p>
          </div>
          <div className="services-grid">
            <article className="service-card"><div className="index">01 / MICRO</div><h3>R1,850 <small>/ month</small></h3><p>Up to 50 transactions per month. For very small businesses needing organised records and basic monthly bookkeeping support.</p></article>
            <article className="service-card"><div className="index">02 / STARTER</div><h3>R2,950 <small>/ month</small></h3><p>Up to 100 transactions per month. For growing owner-managed businesses needing regular reconciliations and clearer records.</p></article>
            <article className="service-card"><div className="index">03 / GROWTH</div><h3>R4,950 <small>/ month</small></h3><p>Up to 200 transactions per month. For businesses needing more consistent monthly bookkeeping and management information.</p></article>
            <article className="service-card"><div className="index">04 / MANAGED</div><h3>From R7,500 <small>/ month</small></h3><p>Up to 350 transactions per month, subject to a scoped review of systems, accounts and reporting needs.</p></article>
          </div>
          <div className="feature-panel" style={{ marginTop: 24 }}>
            <div className="eyebrow">International remote bookkeeping</div>
            <h3>Support for eligible international businesses</h3>
            <p><strong>USD:</strong> Micro $175 · Starter $275 · Growth $450 · Managed from $750 per month.</p>
            <p><strong>GBP:</strong> Micro £135 · Starter £215 · Growth £350 · Managed from £595 per month.</p>
            <p>International packages cover remote bookkeeping support only. Local tax returns, statutory accounts sign-off, audit or assurance, payroll filings, VAT/GST/sales-tax returns, company-secretarial filings and tax-authority representation are excluded unless separately assessed, authorised, competent and contracted.</p>
          </div>
          <div className="feature-panel" style={{ marginTop: 16 }}>
            <div className="eyebrow">One-off starting point</div>
            <h3>Bookkeeping Readiness Review</h3>
            <p><strong>R1,250 · $125 · £95</strong> for a limited review of one entity's supplied records, a missing-document and discrepancy list, and written next steps. Scope and availability are confirmed before booking.</p>
            <p>Additional transaction volumes, bank/payment accounts, payroll, historical catch-up work and forecasting are quoted separately. Prices are proposed starting rates, subject to written scope and capacity confirmation.</p>
          </div>
          <p className="products-note">HRIH Investments is not VAT registered and does not charge South African VAT. International prices are quoted in the agreed currency; transfer, payment-provider and foreign-exchange fees must be confirmed before engagement. Any foreign indirect tax is considered only where legally required. No automatic currency conversion is promised.</p>
          <div className="hero-actions">
            <a className="button button-gold" href={enquiryHref}>Request a bookkeeping quotation</a>
            <a className="button button-whatsapp" href={whatsappHref} target="_blank" rel="noopener noreferrer">Discuss packages on WhatsApp</a>
          </div>
        </div>
      </section>

      <section className="section" id="approach" style={{ background: "#0a111c" }}>
        <div className="container split">
          <div>
            <div className="eyebrow">A straightforward process</div>
            <h2>Know what needs attention. Decide what comes next.</h2>
            <p className="lead" style={{ fontSize: 16 }}>
              We start by understanding your business, identifying the support you need and agreeing
              on a clear scope of work before services begin.
            </p>
            <a className="text-link" href={enquiryHref}>Start a conversation →</a>
          </div>
          <div className="feature-panel">
            <div className="eyebrow">Our approach</div>
            <ul className="feature-list">
              <li>Understand your business and immediate priorities.</li>
              <li>Agree on deliverables, responsibilities and fees.</li>
              <li>Provide structured support and practical updates.</li>
              <li>Review progress and identify the next business priorities.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div className="eyebrow">Getting started</div>
            <h2>A clear first step.</h2>
          </div>
          <div className="steps">
            <div className="step"><strong>01 / ENQUIRE</strong><h3>Tell us about your business</h3><p>Share a little about your business and the support you are looking for.</p></div>
            <div className="step"><strong>02 / DISCUSS</strong><h3>Discuss your requirements</h3><p>We clarify the scope, information required, timing and appropriate service arrangement.</p></div>
            <div className="step"><strong>03 / AGREE</strong><h3>Receive a proposal</h3><p>You receive a clear quotation or service proposal before the engagement proceeds.</p></div>
          </div>
        </div>
      </section>

      <section className="cta" id="contact">
        <div className="container cta-inner">
          <div>
            <div className="eyebrow">Let's talk about your business</div>
            <h2>Ready for more structure and better business support?</h2>
            <p>Contact HRIH Investments to discuss your requirements and request a consultation. We will respond to arrange the next step.</p>
            <p><a className="text-link" href={`mailto:${contactEmail}?cc=${encodeURIComponent(personalEmail)}`}>{contactEmail}</a><br /><a className="text-link" href={`mailto:${personalEmail}`}>Or email Hilton directly: {personalEmail}</a></p>
          </div>
          <a className="button button-gold" href={enquiryHref}>Enquire with HRIH Investments</a>
        </div>
      </section>

      <a className="whatsapp-float" href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="Chat with HRIH Investments on WhatsApp">WhatsApp</a>

      <footer className="footer">
        <div className="container footer-inner">
          <div>© {new Date().getFullYear()} HRIH Investments (Pty) Ltd. All rights reserved.</div>
          <div>Business consulting • Bookkeeping • Financial management support</div>
        </div>
        <div className="container" style={{ marginTop: 14 }}>
          HRIH Investments is not VAT registered. Services are provided subject to an agreed scope and written engagement.
          Tax and statutory submissions are subject to the required client information, supporting documents and applicable authorisations.
          HRIH does not provide audit or assurance services or regulated financial product advice.
        </div>
      </footer>
    </main>
  );
}
