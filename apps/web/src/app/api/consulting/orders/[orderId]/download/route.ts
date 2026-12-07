import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { CONSULTING_PRODUCTS, isConsultingProductId } from "../../../../../../lib/consulting-products";
import { consultingQuery } from "../../../../../../lib/consulting-db";

export const runtime = "nodejs";
type Order = { product_id: string; status: string; download_token_hash: string };
type ProductFile = { file_name: string; pdf_data: string | Uint8Array };

function asPdfBuffer(value: string | Uint8Array): Buffer {
  if (value instanceof Uint8Array) return Buffer.from(value);
  if (value.startsWith("\\x")) return Buffer.from(value.slice(2), "hex");
  throw new Error("Stored product PDF has an unsupported database representation.");
}

export async function GET(request: NextRequest, context: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await context.params;
  const token = request.nextUrl.searchParams.get("token") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(orderId) || token.length < 32 || token.length > 128) {
    return NextResponse.json({ error: "Invalid download link." }, { status: 400 });
  }
  try {
    const [order] = await consultingQuery<Order>(
      "SELECT product_id, status, download_token_hash FROM hrih_consulting.orders WHERE id = $1 LIMIT 1",
      [orderId],
    );
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    const supplied = createHash("sha256").update(token).digest();
    const stored = Buffer.from(order.download_token_hash, "hex");
    if (stored.length !== supplied.length || !timingSafeEqual(stored, supplied)) {
      return NextResponse.json({ error: "Invalid download link." }, { status: 403 });
    }
    if (order.status !== "paid") return NextResponse.json({ error: "Payment is not yet confirmed. Refresh this page shortly." }, { status: 409 });
    if (!isConsultingProductId(order.product_id)) return NextResponse.json({ error: "Product file is not configured." }, { status: 500 });

    const [file] = await consultingQuery<ProductFile>(
      "SELECT file_name, pdf_data FROM hrih_consulting.product_files WHERE product_id = $1 LIMIT 1",
      [order.product_id],
    );
    if (!file) return NextResponse.json({ error: "This product file is not yet available. Please contact HRIH Investments." }, { status: 503 });
    const pdf = asPdfBuffer(file.pdf_data);
    if (pdf.length < 8 || pdf.subarray(0, 5).toString("ascii") !== "%PDF-") {
      throw new Error("Stored product file is not a valid PDF.");
    }
    // Copy Buffer bytes into an ArrayBuffer-backed Uint8Array accepted by NextResponse BodyInit.
    const responseBody = new Uint8Array(pdf.length);
    responseBody.set(pdf);
    return new NextResponse(responseBody, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "attachment; filename=\"" + file.file_name.replace(/[^a-zA-Z0-9._-]/g, "_") + "\"",
        "Content-Length": String(pdf.length),
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Consulting secure product delivery failed", error);
    return NextResponse.json({ error: "Secure delivery is temporarily unavailable." }, { status: 503 });
  }
}
