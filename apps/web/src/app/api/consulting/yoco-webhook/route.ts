import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { supabaseRequest } from "@/lib/consulting-supabase";

export const runtime = "nodejs";
type YocoEvent = { type?: string; payload?: { metadata?: { checkoutId?: string }; id?: string } };

function validSignature(rawBody: string, request: NextRequest, secret: string): boolean {
  const id = request.headers.get("webhook-id");
  const timestamp = request.headers.get("webhook-timestamp");
  const signatures = request.headers.get("webhook-signature");
  if (!id || !timestamp || !signatures || !/^\d+$/.test(timestamp)) return false;
  const seconds = Number(timestamp);
  if (!Number.isSafeInteger(seconds) || Math.abs(Date.now() / 1000 - seconds) > 180) return false;
  if (!secret.startsWith("whsec_")) return false;
  const key = Buffer.from(secret.slice(6), "base64");
  if (!key.length) return false;
  const expected = createHmac("sha256", key).update(id + "." + timestamp + "." + rawBody).digest();
  return signatures.split(" ").some((entry) => {
    const parts = entry.split(",");
    if (parts.length !== 2 || parts[0] !== "v1") return false;
    const received = Buffer.from(parts[1], "base64");
    return received.length === expected.length && timingSafeEqual(received, expected);
  });
}

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.YOCO_WEBHOOK_SECRET;
  if (!webhookSecret) return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 });
  const rawBody = await request.text();
  if (rawBody.length > 64_000) return NextResponse.json({ error: "Payload too large." }, { status: 413 });
  if (!validSignature(rawBody, request, webhookSecret)) return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });

  let event: YocoEvent;
  try { event = JSON.parse(rawBody) as YocoEvent; } catch {
    return NextResponse.json({ error: "Invalid event payload." }, { status: 400 });
  }
  const eventId = request.headers.get("webhook-id");
  const checkoutId = event.payload?.metadata?.checkoutId ??
    (event.type === "checkout.expired" ? event.payload?.id : undefined);
  if (!eventId || !event.type || !checkoutId) return NextResponse.json({ received: true, ignored: true });
  if (!["payment.succeeded", "payment.failed", "checkout.expired"].includes(event.type)) {
    return NextResponse.json({ received: true, ignored: true });
  }

  try {
    const [order] = await supabaseRequest<Array<{ amount_cents: number; currency: string }>>(
      "consulting_orders?select=amount_cents,currency&yoco_checkout_id=eq." + encodeURIComponent(checkoutId) + "&limit=1",
    );
    if (!order) return NextResponse.json({ received: true, ignored: true });

    if (event.type === "payment.succeeded") {
      const secretKey = process.env.YOCO_SECRET_KEY;
      if (!secretKey) return NextResponse.json({ error: "Payment verification is not configured." }, { status: 503 });
      const verifyResponse = await fetch("https://payments.yoco.com/api/checkouts/" + encodeURIComponent(checkoutId), {
        headers: { Authorization: "Bearer " + secretKey }, cache: "no-store",
      });
      if (!verifyResponse.ok) return NextResponse.json({ error: "Could not verify checkout with Yoco." }, { status: 503 });
      const checkout = await verifyResponse.json() as { id?: string; status?: string; amount?: number; currency?: string; paymentId?: string | null; processingMode?: string };
      const payment = event.payload as { amount?: number; currency?: string; status?: string; mode?: string };
      if (checkout.id !== checkoutId || checkout.status !== "completed" || !checkout.paymentId ||
          checkout.amount !== order.amount_cents || checkout.currency !== order.currency ||
          payment.amount !== order.amount_cents || payment.currency !== order.currency || payment.status !== "succeeded" ||
          (checkout.processingMode && payment.mode !== checkout.processingMode)) {
        return NextResponse.json({ error: "Checkout details do not match the order." }, { status: 409 });
      }
    }

    await supabaseRequest("rpc/apply_yoco_consulting_event", {
      method: "POST",
      body: JSON.stringify({ p_event_id: eventId, p_checkout_id: checkoutId, p_event_type: event.type, p_payload: event }),
    });
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Yoco webhook processing failed", error);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 503 });
  }
}
