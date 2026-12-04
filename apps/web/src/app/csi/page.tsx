import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Corporate Social Investment | HRIH Investments",
  description: "HRIH Investments CSI initiatives supporting indigenous heritage, community knowledge, education and locally directed enterprise development."
};

const pillars = [
  ["Heritage and archives", "Support responsible preservation of oral histories, photographs, documents, place names and community-approved cultural collections."],
  ["Language and knowledge", "Encourage intergenerational learning, language continuity and community-controlled educational resources."],
  ["Research and publishing", "Make research pathways more accessible while preserving source provenance, rights, attribution and scholarly integrity."],
  ["Local enterprise", "Connect cultural practitioners, community organisations and local businesses with practical business readiness and networking support."],
  ["Youth and education", "Develop opportunities for heritage education, digital literacy, research skills and mentorship."],
  ["International dialogue", "Create respectful pathways for engagement with indigenous communities across Africa and internationally, where invited."]
];

const regions = ["Africa and the Southern Cape", "Australia", "Aotearoa New Zealand", "North, Central and South America", "Pacific and Oceania", "Arctic and other regions"];

export default function CsiPage() {
  return <main className="site-shell">
    <header className="topbar"><div className="container nav">
      <a className="brand" href="/"><strong>HRIH INVESTMENTS</strong><span>BUSINESS SUPPORT · MANAGEMENT · COMMUNITY IMPACT</span></a>
      <nav className="nav-links" aria-label="Main navigation"><a href="/">Home</a><a href="/business-consulting">Business services</a><a href="/csi">CSI initiatives</a></nav>
      <a className="button button-outline" href="mailto:info@hrihinvestments.net.za?subject=HRIH%20CSI%20Enquiry">Discuss collaboration</a>
    </div></header>

    <section className="hero"><div className="container">
      <div className="eyebrow">HRIH INVESTMENTS · CORPORATE SOCIAL INVESTMENT</div>
      <h1>Heritage, knowledge and <em>community-led opportunity.</em></h1>
      <p className="lead">HRIH Investments is developing a CSI programme to support indigenous heritage, cultural knowledge, education and inclusive enterprise. Our ambition is to connect locally grounded initiatives with respectful dialogue and collaboration across Africa and further abroad.</p>
      <div className="hero-actions"><a className="button button-gold" href="https://alexandria.hrihinvestments.net.za">Explore HRIH Alexandria</a><a className="button button-outline" href="mailto:info@hrihinvestments.net.za?subject=HRIH%20CSI%20Enquiry">Contact HRIH</a></div>
    </div></section>

    <section className="section"><div className="container">
      <div className="section-heading"><div className="eyebrow">Our focus</div><h2>CSI that respects people, knowledge and community authority.</h2><p>Each initiative must be shaped with the relevant community, not imposed on it. Communities determine their representatives, protocols, priorities and what knowledge may be shared.</p></div>
      <div className="services-grid">{pillars.map(([title,description],i)=><article className="service-card" key={title}><div className="index">0{i+1} / PROGRAMME PILLAR</div><h3>{title}</h3><p>{description}</p></article>)}</div>
    </div></section>

    <section className="section" style={{background:"#0a111c"}}><div className="container split">
      <div><div className="eyebrow">Our initiatives</div><h2>Two complementary pathways.</h2>
        <p className="lead" style={{fontSize:16}}>HRIH Alexandria is the research, publishing and heritage-preservation pathway. SME Forum × Swellendam Sakekamer is the local enterprise and networking pathway. They are coordinated under HRIH's CSI strategy but retain separate platforms, governance and information systems.</p>
        <p><a className="text-link" href="https://alexandria.hrihinvestments.net.za">HRIH Alexandria →</a></p>
      </div>
      <div className="feature-panel"><div className="eyebrow">International outlook</div><ul className="feature-list">{regions.map(region=><li key={region}>{region}</li>)}</ul></div>
    </div></section>

    <section className="section"><div className="container">
      <div className="section-heading"><div className="eyebrow">Governance before growth</div><h2>Respect, consent and accountability are non-negotiable.</h2></div>
      <div className="steps">
        <div className="step"><strong>01 / LISTEN</strong><h3>Community invitation</h3><p>Engage with community-authorised organisations and knowledge holders, and understand local decision-making and cultural protocols.</p></div>
        <div className="step"><strong>02 / AGREE</strong><h3>Consent and fair terms</h3><p>Document consent, attribution, ownership, access, benefit-sharing, data custody, responsibilities and withdrawal arrangements.</p></div>
        <div className="step"><strong>03 / REPORT</strong><h3>Measure real outcomes</h3><p>Report verified activities and agreed outcomes. Do not imply partnerships, funding or endorsements that have not been secured.</p></div>
      </div>
      <p style={{marginTop:28,color:"var(--muted)",lineHeight:1.8,fontSize:13}}>International engagement is an objective, not a claim that formal partnerships have already been established. Any funding, travel, grants or monetary contribution is subject to an approved budget and written agreement. HRIH does not claim to represent indigenous communities.</p>
    </div></section>

    <section className="cta"><div className="container cta-inner"><div><div className="eyebrow">Start a conversation</div><h2>Community organisations and institutions are welcome to enquire.</h2><p>We welcome respectful enquiries from community-authorised representatives, researchers and institutions interested in exploring possible collaboration.</p><a className="text-link" href="mailto:info@hrihinvestments.net.za?subject=HRIH%20CSI%20Collaboration">info@hrihinvestments.net.za</a></div><a className="button button-gold" href="mailto:info@hrihinvestments.net.za?subject=HRIH%20CSI%20Collaboration">Contact HRIH</a></div></section>

    <footer className="footer"><div className="container footer-inner"><div>© {new Date().getFullYear()} HRIH Investments (Pty) Ltd.</div><div>Not VAT registered · No VAT charged</div></div><div className="container" style={{marginTop:14}}>This page describes a developing CSI programme. It is not a grant offer, funding commitment, formal partnership, endorsement or legal representation of any community.</div></footer>
  </main>;
}
