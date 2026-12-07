import type { Metadata } from "next";

const resources = [
  {
    number: "01",
    title: "12-month cash-flow planner",
    description: "A simple spreadsheet-ready template to forecast monthly money coming in, money going out and the cash position you expect to carry forward.",
    href: "/resources/hrih-12-month-cash-flow-planner.csv",
    label: "Download cash-flow planner",
    format: "CSV spreadsheet",
  },
  {
    number: "02",
    title: "Monthly bookkeeping close checklist",
    description: "A practical month-end checklist covering source documents, bank reconciliations, customer and supplier balances, payroll records and management review.",
    href: "/resources/hrih-monthly-bookkeeping-checklist.csv",
    label: "Download bookkeeping checklist",
    format: "CSV checklist",
  },
  {
    number: "03",
    title: "New business readiness checklist",
    description: "A structured starting point for organising your business model, customers, pricing, operations, records and compliance responsibilities.",
    href: "/resources/hrih-new-business-readiness-checklist.csv",
    label: "Download business checklist",
    format: "CSV checklist",
  },
];

export const metadata: Metadata = {
  title: "Free SME Business Toolkit & Templates | HRIH Investments",
  description:
    "Free SME cash-flow, business-plan and bookkeeping templates, including editable CSV downloads and an SME toolkit request link.",
  alternates: { canonical: "https://consulting.hrihinvestments.net.za/free-resources" },
  openGraph: {
    title: "Free SME Business Toolkit & Templates | HRIH Investments",
    description:
      "Free SME cash-flow, business-plan and bookkeeping templates, including editable CSV downloads and an SME toolkit request link.",
    url: "https://consulting.hrihinvestments.net.za/free-resources",
    type: "website",
  },
};

const faq = [
  {
    question: "Is the HRIH SME Business Toolkit free?",
    answer: "Yes. The toolkit is offered at no charge. The three starter CSV templates can be downloaded directly; request the full Word and Excel bundle by email while direct downloads are being prepared.",
  },
  {
    question: "Which applications can open the templates?",
    answer: "The resources are CSV files and can be opened in Microsoft Excel, Google Sheets and other compatible spreadsheet applications.",
  },
  {
    question: "Does the cash-flow planner replace bookkeeping or professional advice?",
    answer: "No. The toolkit is an educational planning aid. It does not replace accurate accounting records, tax advice, legal advice, assurance or a professional review of your business circumstances.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

export default function FreeResourcesPage() {
  return (
    <main className="site-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <header className="topbar">
        <div className="container nav">
          <a className="brand" href="https://hrihinvestments.net.za" aria-label="HRIH Investments home">
            <strong>HRIH INVESTMENTS</strong>
            <span>BUSINESS SUPPORT • MANAGEMENT • GROWTH</span>
          </a>
          <nav className="nav-links" aria-label="Main navigation">
            <a href="/business-consulting#services">Services</a>
            <a href="/free-resources" aria-current="page">Free resources</a>
            <a href="/business-consulting#contact">Contact</a>
          </nav>
          <a className="button button-outline" href="/business-consulting#contact">Request a consultation</a>
        </div>
      </header>

      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow">HRIH SME resource library</div>
            <h1>Useful business tools. <em>Free to get started.</em></h1>
            <p className="lead">
              Good business decisions start with organised information. Use these practical,
              editable templates to bring more structure to your cash flow, bookkeeping and
              business planning.
            </p>
            <div className="hero-actions">
              <a className="button button-gold" href="#downloads">Explore free downloads</a>
              <a className="button button-outline" href="/business-consulting#contact">Talk to a consultant</a>
            </div>
          </div>
          <aside className="hero-note">
            <div className="eyebrow">Open resource library</div>
            <div className="big">Plan.<br />Organise.<br />Grow.</div>
            <p>The three starter CSV templates are available without registration. Request the full SME toolkit by email while direct downloads are being prepared.</p>
          </aside>
        </div>
      </section>

      <section className="section" id="sme-toolkit">
        <div className="container">
          <div className="section-heading">
            <div className="eyebrow">Featured free toolkit</div>
            <h2>SME Business Toolkit: plan, manage and understand your numbers.</h2>
            <p>A practical starter bundle for founders, directors, bookkeepers and business advisers. Separate from HRIH premium paid guides.</p>
          </div>
          <div className="feature-panel">
            <div className="eyebrow">Included in the uploaded toolkit</div>
            <ul className="feature-list">
              <li><strong>Cash-flow and business-plan guide:</strong> a 13-week rolling cash-flow sample, monthly cash-flow bridge, modular business-plan template and bookkeeping close guidance.</li>
              <li><strong>Bookkeeping and financial statements workbook:</strong> Excel tabs for cash flow, income statement and balance sheet, with formulas, charts and a balance check.</li>
              <li><strong>General ledger and calculations workbook:</strong> journal-entry examples, double-entry checks, account aggregation and profitability ratios.</li>
            </ul>
            <p className="products-note">The bundle uses illustrative ZAR sample figures. Replace sample values with verified business records and check tax, payroll and other statutory categories for your circumstances. It is an educational planning toolkit, not an audit, assurance engagement, tax opinion or investment offer.</p>
            <a className="button button-gold" href="mailto:info@hrihinvestments.net.za?subject=Request%20for%20the%20free%20HRIH%20SME%20Business%20Toolkit">Request the free SME Toolkit</a>
            <p className="products-note">Direct public file downloads are being prepared; the request link is the interim access route and does not create a payment obligation.</p>
          </div>
        </div>
      </section>

      <section className="section" id="downloads">
        <div className="container">
          <div className="section-heading">
            <div className="eyebrow">Free downloads</div>
            <h2>Start with the fundamentals.</h2>
            <p>Each resource is an editable CSV file that opens in Microsoft Excel, Google Sheets and compatible spreadsheet applications.</p>
          </div>
          <div className="products-grid">
            {resources.map((resource) => (
              <article className="product-card" key={resource.number}>
                <div className="product-topline">
                  <span className="index">FREE RESOURCE / {resource.number}</span>
                  <span className="product-tag">Free</span>
                </div>
                <h3>{resource.title}</h3>
                <p>{resource.description}</p>
                <div className="product-price">
                  <strong>R0</strong>
                  <span>{resource.format}</span>
                </div>
                <a className="button button-gold product-interest" href={resource.href} download>{resource.label}</a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "#0a111c" }}>
        <div className="container split">
          <div>
            <div className="eyebrow">A useful starting point, not a substitute for advice</div>
            <h2>Make the numbers and next steps easier to see.</h2>
            <p className="lead" style={{ fontSize: 16 }}>
              These templates are general educational tools. Adapt them to your circumstances
              and verify tax, legal, payroll and regulatory obligations with the appropriate
              qualified professional.
            </p>
          </div>
          <div className="feature-panel">
            <div className="eyebrow">Need help applying them?</div>
            <ul className="feature-list">
              <li>Bookkeeping and monthly financial record support.</li>
              <li>Cash-flow planning and management reporting.</li>
              <li>Business planning and operational improvement.</li>
              <li>Administration and compliance coordination.</li>
            </ul>
            <a className="text-link" href="/business-consulting#contact">Discuss your business requirements →</a>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div className="eyebrow">Common questions</div>
            <h2>Free business templates: FAQs.</h2>
          </div>
          <div className="services-grid">
            {faq.map((item) => (
              <article className="service-card" key={item.question}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="container cta-inner">
          <div>
            <div className="eyebrow">HRIH Investments</div>
            <h2>When you are ready for more hands-on support.</h2>
            <p>We help entrepreneurs and established businesses with practical consulting, bookkeeping and financial management support.</p>
          </div>
          <a className="button button-gold" href="/business-consulting#contact">Request a consultation</a>
        </div>
      </section>

      <footer className="footer">
        <div className="container footer-inner">
          <div>© {new Date().getFullYear()} HRIH Investments (Pty) Ltd. All rights reserved.</div>
          <div><a href="/business-consulting">Business consulting</a> • <a href="/free-resources">Free SME resources</a></div>
        </div>
        <div className="container" style={{ marginTop: 14 }}>
          General information only; no audit, assurance or regulated financial product advice is provided.
          HRIH Investments is not VAT registered.
        </div>
      </footer>
    </main>
  );
}
