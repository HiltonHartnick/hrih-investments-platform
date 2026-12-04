import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { consultingQuery } from "../../../../lib/consulting-db";

export const runtime = "nodejs";
type YocoEvent = {
  id?: string;
  type?: string;
  payload?: {
    id?: string;
    amount?: number;
    currency?: string;
    status?: string;
    mode?: string;
    metadata?: { checkoutId?: string; orderId?: string };
  };
};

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
  const checkoutId = event.payload?.metadata?.checkoutId;
  const supportedEvents = ["payment.succeeded", "payment.failed", "refund.succeeded", "refund.failed"];
  if (!eventId || !event.type || !supportedEvents.includes(event.type)) {
    return NextResponse.json({ received: true, ignored: true });
  }
  if (!checkoutId) return NextResponse.json({ error: "Webhook is missing checkout metadata." }, { status: 400 });

  try {
    const [order] = await consultingQuery<{ id: string; amount_cents: number; currency: string }>(
      "SELECT id, amount_cents, currency FROM hrih_consulting.orders WHERE yoco_checkout_id = $1 LIMIT 1",
      [checkoutId],
    );
    if (!order) return NextResponse.json({ received: true, ignored: true });

    if (event.type === "payment.succeeded") {
      const secretKey = process.env.YOCO_SECRET_KEY;
      if (!secretKey) return NextResponse.json({ error: "Payment verification is not configured." }, { status: 503 });
      const verifyResponse = await fetch("https://payments.yoco.com/api/checkouts/" + encodeURIComponent(checkoutId), {
        headers: { Authorization: "Bearer " + secretKey }, cache: "no-store",
      });
      if (!verifyResponse.ok) return NextResponse.json({ error: "Could not verify checkout with Yoco." }, { status: 503 });
      const checkout = await verifyResponse.json() as {
        id?: string; status?: string; amount?: number; currency?: string; metadata?: { orderId?: string };
      };
      const payment = event.payload;
      if (checkout.id !== checkoutId || checkout.status !== "completed" ||
          checkout.amount !== order.amount_cents || checkout.currency !== order.currency ||
          checkout.metadata?.orderId !== order.id ||
          payment?.amount !== order.amount_cents || payment.currency !== order.currency ||
          payment.status !== "succeeded") {
        return NextResponse.json({ error: "Checkout details do not match the order." }, { status: 409 });
      }
    }

    await consultingQuery(
      "SELECT hrih_consulting.apply_yoco_event($1, $2, $3, $4::jsonb)",
      [eventId, checkoutId, event.type, JSON.stringify(event)],
    );
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Yoco webhook processing failed", error);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 503 });
  }
}
