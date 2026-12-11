type PublicProduct = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  price: number | string;
  is_featured: boolean | null;
};

async function getPublicProducts(): Promise<{ products: PublicProduct[]; unavailable: boolean }> {
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!projectUrl || !publishableKey) {
    return { products: [], unavailable: true };
  }

  try {
    const endpoint = new URL('/rest/v1/products', projectUrl);
    endpoint.search = new URLSearchParams({
      select: 'id,name,description,category,price,is_featured',
      is_active: 'eq.true',
      access_tier: 'eq.public',
      order: 'is_featured.desc,created_at.desc',
      limit: '24',
    }).toString();

    const response = await fetch(endpoint, {
      headers: { apikey: publishableKey, Accept: 'application/json' },
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error('[Marketplace catalogue] Supabase returned status:', response.status);
      return { products: [], unavailable: true };
    }

    const rows: unknown = await response.json();
    if (!Array.isArray(rows)) {
      return { products: [], unavailable: true };
    }

    const products = rows.filter((row): row is PublicProduct => {
      if (!row || typeof row !== 'object') return false;
      const item = row as Record<string, unknown>;
      return typeof item.id === 'string'
        && typeof item.name === 'string'
        && typeof item.category === 'string'
        && (typeof item.price === 'number' || typeof item.price === 'string');
    });

    return { products, unavailable: false };
  } catch (error) {
    console.error('[Marketplace catalogue] Request failed:', error instanceof Error ? error.message : 'Unknown error');
    return { products: [], unavailable: true };
  }
}

export const dynamic = 'force-dynamic';

export default async function CataloguePage() {
  const { products, unavailable } = await getPublicProducts();

  return (
    <main className="subpage">
      <header className="site-header">
        <a className="wordmark" href="/"><span className="wordmark-mark">H</span><span>HRIH <small>MARKETPLACE</small></span></a>
        <nav><a href="/">Home</a><a href="/membership">Membership</a></nav>
      </header>
      <section className="subpage-content">
        <div className="eyebrow"><span /> DIGITAL MARKETPLACE</div>
        <h1>Resources with<br /><em>purpose.</em></h1>
        <p className="hero-copy">Explore public resources published in the HRIH catalogue. Listings shown here are read directly from the marketplace database; member-only and unpublished records are excluded.</p>

        {unavailable ? (
          <div className="notice" role="status">
            <strong>Catalogue connection not available</strong>
            <p>The live catalogue is not connected yet. No sample products or invented prices are displayed. Please check back while the database connection is configured.</p>
          </div>
        ) : products.length === 0 ? (
          <div className="notice" role="status">
            <strong>The catalogue is being curated</strong>
            <p>There are currently no published public listings. Products will appear here after their source, licence and listing details have been reviewed.</p>
          </div>
        ) : (
          <div className="catalogue-grid" aria-label="Published marketplace products">
            {products.map((product) => {
              const price = Number(product.price);
              return (
                <article className="product-card" key={product.id}>
                  <div className="product-card-top">
                    <span>{product.category}</span>
                    {product.is_featured ? <span className="product-featured">FEATURED</span> : null}
                  </div>
                  <h2>{product.name}</h2>
                  {product.description ? <p>{product.description}</p> : <p>Verified digital marketplace listing.</p>}
                  <div className="product-price">
                    <span>Listed price</span>
                    <strong>{Number.isFinite(price) ? new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' }).format(price) : 'Price on request'}</strong>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        <a className="text-link" href="/">← Back to marketplace</a>
      </section>
    </main>
  );
}
