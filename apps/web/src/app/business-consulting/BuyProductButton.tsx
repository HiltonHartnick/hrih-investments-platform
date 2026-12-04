"use client";

import { useState, type FormEvent } from "react";

export function BuyProductButton({ productId }: { productId: string }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function startCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/consulting/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, email }),
      });
      const result = await response.json() as { redirectUrl?: string; error?: string };
      if (!response.ok || !result.redirectUrl) throw new Error(result.error || "Checkout could not be started.");
      window.location.assign(result.redirectUrl);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Checkout could not be started.");
      setBusy(false);
    }
  }

  return (
    <form className="product-buy-form" onSubmit={startCheckout}>
      <label className="sr-only" htmlFor={"buyer-email-" + productId}>Email for product delivery</label>
      <input
        id={"buyer-email-" + productId}
        type="email"
        autoComplete="email"
        required
        maxLength={254}
        placeholder="Your email address"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        disabled={busy}
      />
      <button className="button button-gold product-interest" type="submit" disabled={busy}>
        {busy ? "Connecting to Yoco…" : "Buy securely with Yoco"}
      </button>
      {error ? <p role="alert" className="checkout-error">{error}</p> : null}
      <p className="checkout-help">Secure hosted checkout. Your card details are handled by Yoco.</p>
    </form>
  );
}
