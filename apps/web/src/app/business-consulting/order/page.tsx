import Link from "next/link";

export const metadata = { title: "Your HRIH product order" };

export default async function ConsultingOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; token?: string }>;
}) {
  const { order, token } = await searchParams;
  const valid = typeof order === "string" && /^[0-9a-f-]{36}$/i.test(order) &&
    typeof token === "string" && token.length >= 32 && token.length <= 128;
  const downloadHref = valid
    ? "/api/consulting/orders/" + encodeURIComponent(order) + "/download?token=" + encodeURIComponent(token)
    : undefined;

  return (
    <main className="site-shell">
      <section className="section">
        <div className="container" style={{ maxWidth: 720, marginInline: "auto" }}>
          <div className="eyebrow">HRIH Investments · Digital products</div>
          <h1>Thank you for your order.</h1>
          <p className="lead">Yoco has returned you to HRIH Investments. We are checking the payment notification before releasing your PDF.</p>
          {downloadHref ? (
            <p><a className="button button-gold" href={downloadHref}>Check payment and access download</a></p>
          ) : (
            <p>We could not validate this order link. Please contact info@hrihinvestments.net.za for assistance.</p>
          )}
          <p className="products-note">If payment has just completed, allow a short time for Yoco's secure notification to arrive, then refresh and try again. The return page itself does not mark an order as paid.</p>
          <Link className="text-link" href="/business-consulting">Return to HRIH Consulting</Link>
        </div>
      </section>
    </main>
  );
}
