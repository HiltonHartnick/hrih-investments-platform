import test from 'node:test';
import assert from 'node:assert/strict';
import { extractProductMetadata } from './scraper.js';

test('extracts a Product JSON-LD record and price', () => {
  const html = `<script type="application/ld+json">{"@context":"https://schema.org","@type":"Product","name":"Sample Guide","description":"A test description","category":"ebook","offers":{"@type":"Offer","price":"125.50"}}</script>`;
  assert.deepEqual(extractProductMetadata(html, 'https://shop.example/product'), {
    type: 'ebook',
    title: 'Sample Guide',
    description: 'A test description',
    base_price: 125.5,
    source_url: 'https://shop.example/product',
  });
});

test('falls back to Open Graph metadata and leaves missing price null', () => {
  const html = `<meta property="og:title" content="Open Graph title"><meta property="og:description" content="A description">`;
  const item = extractProductMetadata(html, 'https://shop.example/item');
  assert.equal(item.title, 'Open Graph title');
  assert.equal(item.description, 'A description');
  assert.equal(item.base_price, null);
});

test('rejects pages without a discoverable title', () => {
  assert.throws(() => extractProductMetadata('<html></html>', 'https://shop.example/item'), /No product title/);
});

test('does not accept a malformed or negative structured price', () => {
  const html = `<script type="application/ld+json">{"@type":"Product","name":"No Price","offers":{"price":"-5"}}</script>`;
  assert.equal(extractProductMetadata(html, 'https://shop.example/item').base_price, null);
});

test('reads metadata when content appears before property and supports single quotes', () => {
  const html = `<meta content='Quoted title' property='og:title'><meta name="description" content="Short description">`;
  const item = extractProductMetadata(html, 'https://shop.example/item');
  assert.equal(item.title, 'Quoted title');
  assert.equal(item.description, 'Short description');
});
