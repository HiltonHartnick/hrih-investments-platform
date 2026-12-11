export default function MembershipPage() {
  return (
    <main className="subpage">
      <header className="site-header">
        <a className="wordmark" href="/"><span className="wordmark-mark">H</span><span>HRIH <small>MARKETPLACE</small></span></a>
        <nav><a href="/">Home</a><a href="/catalogue">Catalogue</a></nav>
      </header>
      <section className="subpage-content">
        <div className="eyebrow"><span /> MEMBERSHIP</div>
        <h1>Your next step<br /><em>starts here.</em></h1>
        <p className="hero-copy">Membership information and account services are being prepared. Sign-in, member records, benefits and recurring billing will be enabled only after the secure account and payment integrations are complete.</p>
        <div className="notice"><strong>Member accounts are not yet open</strong><p>This preview does not collect passwords, payment details or personal information. Please check back for the verified launch.</p></div>
        <a className="text-link" href="/">← Back to marketplace</a>
      </section>
    </main>
  );
}
