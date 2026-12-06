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
    metadata?: { checkoutId?: string; orderId?: string; productId?: string };
  };
};

type ConsultingOrder = {
  id: string;
  amount_cents: number;
  currency: string;
  yoco_checkout_id: string | null;
};

type YocoEventApplyResult = {
  ok?: boolean;
  duplicate?: boolean;
  ignored?: boolean;
  event_id_conflict?: boolean;
  state_conflict?: boolean;
  no_state_change?: boolean;
  requires_provider_verification?: boolean;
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

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > 64_000) return NextResponse.json({ error: "Payload too large." }, { status: 413 });

  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, "utf8") > 64_000) {
    return NextResponse.json({ error: "Payload too large." }, { status: 413 });
  }
  if (!validSignature(rawBody, request, webhookSecret)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let event: YocoEvent;
  try {
    event = JSON.parse(rawBody) as YocoEvent;
  } catch {
    return NextResponse.json({ error: "Invalid event payload." }, { status: 400 });
  }

  const eventId = request.headers.get("webhook-id");
  const supportedEvents = ["payment.succeeded", "payment.failed", "refund.succeeded", "refund.failed"];
  if (!eventId || !event.type || !supportedEvents.includes(event.type)) {
    return NextResponse.json({ received: true, ignored: true });
  }

  const orderId = event.payload?.metadata?.orderId;
  if (!orderId || !/^[0-9a-f-]{36}$/i.test(orderId)) {
    return NextResponse.json({ error: "Webhook is missing valid order metadata." }, { status: 400 });
  }

  try {
    const [order] = await consultingQuery<ConsultingOrder>(
      "SELECT id, amount_cents, currency, yoco_checkout_id FROM hrih_consulting.orders WHERE id = $1 LIMIT 1",
      [orderId],
    );
    if (!order) return NextResponse.json({ received: true, ignored: true });
    if (!order.yoco_checkout_id) {
      return NextResponse.json({ error: "The order has no persisted Yoco checkout reference yet." }, { status: 503 });
    }

    const checkoutId = order.yoco_checkout_id;
    const suppliedCheckoutId = event.payload?.metadata?.checkoutId;
    if (suppliedCheckoutId && suppliedCheckoutId !== checkoutId) {
      return NextResponse.json({ error: "Checkout reference does not match the order." }, { status: 409 });
    }

    if (event.type === "payment.succeeded") {
      const secretKey = process.env.YOCO_SECRET_KEY;
      if (!secretKey) {
        return NextResponse.json({ error: "Payment verification is not configured." }, { status: 503 });
      }

      const verifyResponse = await fetch(
        "https://payments.yoco.com/api/checkouts/" + encodeURIComponent(checkoutId),
        { headers: { Authorization: "Bearer " + secretKey }, cache: "no-store" },
      );
      if (!verifyResponse.ok) {
        return NextResponse.json({ error: "Could not verify checkout with Yoco." }, { status: 503 });
      }

      const checkout = await verifyResponse.json() as {
        id?: string;
        status?: string;
        amount?: number;
        currency?: string;
        metadata?: { orderId?: string };
      };
      const payment = event.payload;
      if (
        checkout.id !== checkoutId ||
        checkout.status !== "completed" ||
        checkout.amount !== order.amount_cents ||
        checkout.currency !== order.currency ||
        checkout.metadata?.orderId !== order.id ||
        payment?.amount !== order.amount_cents ||
        payment.currency !== order.currency ||
        payment.status !== "succeeded" ||
        payment.metadata?.orderId !== order.id
      ) {
        return NextResponse.json({ error: "Checkout details do not match the order." }, { status: 409 });
      }
    }

    if (event.type === "payment.failed" && event.payload?.status !== "failed") {
      return NextResponse.json({ error: "Payment failure details do not match the event." }, { status: 409 });
    }

    const [applied] = await consultingQuery<{ result: YocoEventApplyResult }>(
      "SELECT hrih_consulting.apply_yoco_event($1, $2, $3, $4::jsonb) AS result",
      [eventId, checkoutId, event.type, JSON.stringify(event)],
    );
    if (!applied?.result) {
      throw new Error("Yoco event processing returned no database result.");
    }
    if (applied.result.event_id_conflict) {
      return NextResponse.json({ error: "Webhook event identifier conflicts with an earlier event." }, { status: 409 });
    }
    if (applied.result.state_conflict) {
      return NextResponse.json({ error: "Order state conflicts with this payment event." }, { status: 409 });
    }
    return NextResponse.json({
      received: true,
      duplicate: applied.result.duplicate === true,
      requiresProviderVerification: applied.result.requires_provider_verification === true,
    });
  } catch (error) {
    console.error("Yoco webhook processing failed", error);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 503 });
  }
}
