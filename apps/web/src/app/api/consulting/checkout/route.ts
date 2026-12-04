import { createHash, randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { CONSULTING_PRODUCTS, isConsultingProductId } from "@/lib/consulting-products";
import { supabaseRequest } from "@/lib/consulting-supabase";

export const runtime = "nodejs";
type CreatedOrder = { id: string };
type YocoCheckout = { id?: string; redirectUrl?: string };

export async function POST(request: NextRequest) {
  const secretKey = process.env.YOCO_SECRET_KEY;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!secretKey || !siteUrl) return NextResponse.json({ error: "Online checkout is not configured yet." }, { status: 503 });

  let input: { productId?: unknown; email?: unknown };
  try { input = await request.json(); } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (!isConsultingProductId(input.productId)) return NextResponse.json({ error: "Select a valid HRIH product." }, { status: 400 });
  if (typeof input.email !== "string" || input.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const product = CONSULTING_PRODUCTS[input.productId];
  const orderId = randomUUID();
  const downloadToken = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(downloadToken).digest("hex");
  try {
    const [order] = await supabaseRequest<CreatedOrder[]>("consulting_orders", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify([{
        id: orderId, product_id: input.productId, product_title: product.title,
        amount_cents: product.amountCents, currency: "ZAR",
        customer_email: input.email.trim().toLowerCase(),
        download_token_hash: tokenHash, status: "pending",
      }]),
    });
    if (!order?.id) throw new Error("Order record was not created.");

    const base = siteUrl.replace(/\/$/, "");
    const checkoutResponse = await fetch("https://payments.yoco.com/api/checkouts", {
      method: "POST",
      headers: { Authorization: "Bearer " + secretKey, "Content-Type": "application/json", "Idempotency-Key": orderId },
      body: JSON.stringify({
        amount: product.amountCents,
        currency: "ZAR",
        successUrl: base + "/business-consulting/order?order=" + orderId + "&token=" + encodeURIComponent(downloadToken),
        cancelUrl: base + "/business-consulting?payment=cancelled",
        failureUrl: base + "/business-consulting?payment=failed",
        metadata: { orderId, productId: input.productId },
        externalId: orderId,
      }),
      cache: "no-store",
    });
    if (!checkoutResponse.ok) {
      const detail = await checkoutResponse.text();
      await supabaseRequest("consulting_orders?id=eq." + orderId, {
        method: "PATCH", body: JSON.stringify({ status: "checkout_failed" }),
      });
      console.error("Yoco checkout rejected request", checkoutResponse.status, detail.slice(0, 250));
      return NextResponse.json({ error: "Yoco could not start checkout. Please try again later." }, { status: 502 });
    }
    const checkout = await checkoutResponse.json() as YocoCheckout;
    if (!checkout.id || !checkout.redirectUrl || !checkout.redirectUrl.startsWith("https://")) {
      throw new Error("Yoco returned an invalid checkout response.");
    }
    await supabaseRequest("consulting_orders?id=eq." + orderId, {
      method: "PATCH", body: JSON.stringify({ yoco_checkout_id: checkout.id }),
    });
    return NextResponse.json({ redirectUrl: checkout.redirectUrl }, { status: 201 });
  } catch (error) {
    console.error("Consulting checkout initialization failed", error);
    return NextResponse.json({ error: "Checkout is temporarily unavailable. Please contact HRIH Investments." }, { status: 503 });
  }
}
