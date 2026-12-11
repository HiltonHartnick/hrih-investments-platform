import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const USER_AGENT = 'HRIH-InventoryBot/1.0 (+https://www.hrihinvestments.net.za)';
const MAX_HTML_BYTES = 2_000_000;
const MAX_REDIRECTS = 3;

async function readLimitedText(response, maxBytes) {
  const reader = response.body?.getReader();
  if (!reader) return '';
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error('Response body exceeds the configured size limit.');
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks, total).toString('utf8');
}

function cleanText(value) {
  return typeof value === 'string' ? value.replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/gi, ' ').replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/\s+/g, ' ').trim() : '';
}

function metaContent(html, key) {
  const wanted = key.toLowerCase();
  for (const tag of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attributes = {};
    for (const attr of tag[0].matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
      attributes[attr[1].toLowerCase()] = attr[2] ?? attr[3] ?? attr[4] ?? '';
    }
    if ((attributes.property ?? '').toLowerCase() === wanted || (attributes.name ?? '').toLowerCase() === wanted) {
      return cleanText(attributes.content ?? '');
    }
  }
  return '';
}

function walkJsonLd(node, found = []) {
  if (!node || typeof node !== 'object') return found;
  if (Array.isArray(node)) { for (const item of node) walkJsonLd(item, found); return found; }
  const types = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
  if (types.some((item) => ['Product', 'ProductGroup'].includes(item))) found.push(node);
  for (const key of ['@graph', 'mainEntity', 'itemListElement']) if (node[key]) walkJsonLd(node[key], found);
  return found;
}

export function extractProductMetadata(html, pageUrl) {
  const scripts = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const products = [];
  for (const match of scripts) { try { walkJsonLd(JSON.parse(match[1]), products); } catch { /* Ignore malformed JSON-LD. */ } }
  const product = products[0] ?? {};
  const offers = Array.isArray(product.offers) ? product.offers[0] : (product.offers ?? {});
  const title = cleanText(product.name) || metaContent(html, 'og:title') || cleanText((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) ?? [])[1] ?? '');
  const description = cleanText(product.description) || metaContent(html, 'og:description') || metaContent(html, 'description');
  const rawPrice = offers.price ?? offers.lowPrice ?? null;
  const parsedPrice = rawPrice === null || rawPrice === '' ? null : Number(rawPrice);
  if (!title) throw new Error('No product title found in structured data or page metadata.');
  return {
    type: (cleanText(product.category) || 'uncategorized').slice(0, 80),
    title: title.slice(0, 250),
    description: description.slice(0, 2000),
    base_price: Number.isFinite(parsedPrice) && parsedPrice >= 0 ? parsedPrice : null,
    source_url: pageUrl,
  };
}

function isPublicHttpsUrl(value) {
  let url;
  try { url = new URL(value); } catch { return false; }
  const host = url.hostname.toLowerCase();
  return url.protocol === 'https:' && !url.username && !url.password && !!host
    && host !== 'localhost' && !host.endsWith('.localhost') && !host.endsWith('.local')
    && !/^\d{1,3}(\.\d{1,3}){3}$/.test(host) && !host.includes(':');
}

async function fetchSameHost(url, allowedHosts, accept = 'text/html,application/xhtml+xml') {
  let current = new URL(url);
  const originalHost = current.hostname.toLowerCase();
  if (!isPublicHttpsUrl(current.href) || !allowedHosts.has(originalHost)) throw new Error('URL host is not in SCRAPER_ALLOWED_HOSTS.');
  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects += 1) {
    const response = await fetch(current, { redirect: 'manual', signal: AbortSignal.timeout(15000), headers: { 'user-agent': USER_AGENT, accept } });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get('location');
      if (!location || redirects === MAX_REDIRECTS) throw new Error('Redirect limit reached or missing Location header.');
      const next = new URL(location, current);
      if (!isPublicHttpsUrl(next.href) || next.hostname.toLowerCase() !== originalHost) throw new Error('Cross-host or non-HTTPS redirect blocked.');
      current = next;
      continue;
    }
    return { response, finalUrl: current.href };
  }
  throw new Error('Unable to fetch URL safely.');
}

export async function checkRobots(url, allowedHosts) {
  const page = new URL(url);
  const { response } = await fetchSameHost(new URL('/robots.txt', page.origin).href, allowedHosts, 'text/plain');
  if (response.status === 404) return true;
  if (!response.ok) throw new Error('robots.txt could not be checked; refusing to scrape.');
  const rules = [];
  let active = false;
  for (const raw of (await response.text()).split(/\r?\n/)) {
    const line = raw.split('#')[0].trim();
    const colon = line.indexOf(':');
    if (colon < 0) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    if (key === 'user-agent') active = value === '*' || value.toLowerCase() === 'hrih-inventorybot';
    else if (active && key === 'disallow' && value) rules.push(value);
  }
  return !rules.some((rule) => page.pathname.startsWith(rule));
}

export async function scrapeOne(url, allowedHosts) {
  if (!isPublicHttpsUrl(url)) throw new Error('Only public HTTPS URLs are accepted.');
  if (!allowedHosts.has(new URL(url).hostname.toLowerCase())) throw new Error('URL host is not in SCRAPER_ALLOWED_HOSTS.');
  if (!(await checkRobots(url, allowedHosts))) throw new Error('robots.txt disallows this path.');
  const { response, finalUrl } = await fetchSameHost(url, allowedHosts);
  if (!response.ok) throw new Error(`Source returned HTTP ${response.status}.`);
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) throw new Error('Source did not return HTML.');
  if (Number(response.headers.get('content-length') ?? 0) > MAX_HTML_BYTES) throw new Error('Source page exceeds the size limit.');
  const html = await readLimitedText(response, MAX_HTML_BYTES);
  return extractProductMetadata(html, finalUrl);
}

export async function submitInventory(item, endpoint, apiKey) {
  const target = new URL(endpoint);
  if (target.protocol !== 'https:') throw new Error('Inventory endpoint must use HTTPS.');
  const response = await fetch(target, { method: 'POST', signal: AbortSignal.timeout(15000), headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(item) });
  if (!response.ok) throw new Error(`Inventory receiver returned HTTP ${response.status}.`);
}

async function main() {
  const allowedHosts = new Set((process.env.SCRAPER_ALLOWED_HOSTS ?? '').split(',').map((host) => host.trim().toLowerCase()).filter(Boolean));
  const endpoint = process.env.INVENTORY_INGEST_URL;
  const apiKey = process.env.CRM_INTERNAL_API_KEY;
  const urls = process.argv.slice(2);
  if (!allowedHosts.size) throw new Error('Set SCRAPER_ALLOWED_HOSTS to an explicit comma-separated host allowlist.');
  if (!endpoint || !apiKey) throw new Error('Set INVENTORY_INGEST_URL and CRM_INTERNAL_API_KEY.');
  if (!urls.length) throw new Error('Pass explicit HTTPS product URLs; automatic crawling is disabled.');
  for (const url of urls) {
    try {
      const item = await scrapeOne(url, allowedHosts);
      if (item.base_price === null) { console.log(`[Review required] ${item.title}: missing structured price; not submitted.`); continue; }
      await submitInventory(item, endpoint, apiKey);
      console.log(`[Submitted for review] ${item.title}`);
    } catch (error) { console.error(`[Skipped] ${url}: ${error instanceof Error ? error.message : 'Unknown error'}`); }
    await delay(1500);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((error) => { console.error(`[Scraper] ${error.message}`); process.exitCode = 1; });
}
