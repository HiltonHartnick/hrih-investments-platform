import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { CONSULTING_PRODUCTS, isConsultingProductId } from "@/lib/consulting-products";
import { getConsultingSupabaseConfig, supabaseRequest, supabaseStorageRequest } from "@/lib/consulting-supabase";

export const runtime = "nodejs";
type Order = { product_id: string; status: string; download_token_hash: string };

export async function GET(request: NextRequest, context: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await context.params;
  const token = request.nextUrl.searchParams.get("token") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(orderId) || token.length < 32 || token.length > 128) {
    return NextResponse.json({ error: "Invalid download link." }, { status: 400 });
  }
  try {
    const [order] = await supabaseRequest<Order[]>(
      "consulting_orders?select=product_id,status,download_token_hash&id=eq." + encodeURIComponent(orderId) + "&limit=1",
    );
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    const supplied = createHash("sha256").update(token).digest();
    const stored = Buffer.from(order.download_token_hash, "hex");
    if (stored.length !== supplied.length || !timingSafeEqual(stored, supplied)) {
      return NextResponse.json({ error: "Invalid download link." }, { status: 403 });
    }
    if (order.status !== "paid") return NextResponse.json({ error: "Payment is not yet confirmed. Refresh this page shortly." }, { status: 409 });
    if (!isConsultingProductId(order.product_id)) return NextResponse.json({ error: "Product file is not configured." }, { status: 500 });

    const objectPath = CONSULTING_PRODUCTS[order.product_id].objectPath;
    const signed = await supabaseStorageRequest<{ signedURL?: string }>(
      "object/sign/hrih-consulting-products/" + objectPath.split("/").map(encodeURIComponent).join("/"),
      { method: "POST", body: JSON.stringify({ expiresIn: 300 }) },
    );
    if (!signed.signedURL) throw new Error("Private storage did not return a signed URL.");
    const { url } = getConsultingSupabaseConfig();
    const target = signed.signedURL.startsWith("http") ? signed.signedURL : url + "/storage/v1" + signed.signedURL;
    return NextResponse.redirect(target);
  } catch (error) {
    console.error("Consulting secure product delivery failed", error);
    return NextResponse.json({ error: "Secure delivery is temporarily unavailable." }, { status: 503 });
  }
}
