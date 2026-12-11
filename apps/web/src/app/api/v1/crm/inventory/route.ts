import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

type InventoryPayload = {
  type?: unknown;
  title?: unknown;
  base_price?: unknown;
  source_url?: unknown;
};

export async function POST(request: Request) {
  const expectedKey = process.env.CRM_INTERNAL_API_KEY;
  const authHeader = request.headers.get('authorization');
  const suppliedKey = authHeader?.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length)
    : '';

  if (!expectedKey || !suppliedKey || suppliedKey !== expectedKey) {
    return NextResponse.json({ error: 'Unauthorized system access' }, { status: 401 });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseRestUrl = supabaseUrl?.endsWith('/') ? supabaseUrl.slice(0, -1) : supabaseUrl;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      { error: 'Inventory service is not configured' },
      { status: 503 },
    );
  }

  let body: InventoryPayload;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json({ error: 'JSON payload must be an object' }, { status: 400 });
    }
    body = parsed as InventoryPayload;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const rawPrice = body.base_price;
  const price = typeof rawPrice === 'number'
    ? rawPrice
    : typeof rawPrice === 'string' && rawPrice.trim() !== ''
      ? Number(rawPrice)
      : Number.NaN;
  const category = typeof body.type === 'string' && body.type.trim()
    ? body.type.trim()
    : 'physical';
  const sourceUrl = typeof body.source_url === 'string' && body.source_url.trim()
    ? body.source_url.trim()
    : null;

  if (!title || title.length > 250 || !Number.isFinite(price) || price < 0) {
    return NextResponse.json(
      { error: 'A title of 1–250 characters and a valid non-negative base_price are required' },
      { status: 400 },
    );
  }

  if (category.length > 80) {
    return NextResponse.json({ error: 'type must be 80 characters or fewer' }, { status: 400 });
  }

  if (sourceUrl && sourceUrl.length > 2048) {
    return NextResponse.json({ error: 'source_url must be 2048 characters or fewer' }, { status: 400 });
  }

  if (sourceUrl) {
    try {
      const parsedUrl = new URL(sourceUrl);
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        throw new Error('Unsupported URL protocol');
      }
    } catch {
      return NextResponse.json({ error: 'source_url must be a valid HTTP(S) URL' }, { status: 400 });
    }
  }

  try {
    // Scraped items enter the HRIH internal catalogue as inactive pending review.
    // The service-role key is used only on the server and must never use a NEXT_PUBLIC_ prefix.
    const response = await fetch(
      `${supabaseRestUrl}/rest/v1/hrih_products`,
      {
        method: 'POST',
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          name: title,
          category,
          unit_price: price,
          source_url: sourceUrl,
          active: false,
        }),
        cache: 'no-store',
      },
    );

    if (!response.ok) {
      // Do not forward database response bodies or credentials to the caller.
      console.error('[CRM inventory] Supabase insert failed:', response.status);
      return NextResponse.json({ error: 'Inventory record could not be saved' }, { status: 502 });
    }

    const rows = (await response.json()) as Array<{ id: string; name: string; active: boolean }>;
    const product = rows[0];

    if (!product) {
      return NextResponse.json({ error: 'Inventory record was not returned' }, { status: 502 });
    }

    return NextResponse.json(
      { success: true, product: { id: product.id, title: product.name, active: product.active } },
      { status: 201 },
    );
  } catch (error) {
    console.error('[CRM inventory] Request failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Inventory service temporarily unavailable' }, { status: 503 });
  }
}
