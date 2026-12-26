import { normalizeEntry } from '../core/entry.js';

export function parseManifest(input, config = {}) {
  const data = typeof input === 'string' ? JSON.parse(input) : input;
  const entries = Array.isArray(data) ? data : data?.entries;
  if (!Array.isArray(entries))
    throw new TypeError('Manifest must be an array or { entries: [] }');
  const ids = new Set();
  return entries.map((input) => {
    const entry = normalizeEntry(input, config);
    if (ids.has(entry.id))
      throw new Error(`Duplicate manifest id: ${entry.id}`);
    ids.add(entry.id);
    // No raw HTML or executable renderer is part of the manifest contract.
    if ('html' in input || 'render' in input)
      throw new TypeError('Manifests do not accept HTML or render callbacks');
    return entry;
  });
}

export async function fetchManifest(
  url,
  { signal, fetcher = globalThis.fetch, config = {}, maxBytes = 1048576 } = {},
) {
  const response = await fetcher(url, { signal, credentials: 'omit' });
  if (!response.ok)
    throw new Error(`Manifest request failed: ${response.status}`);
  if (Number(response.headers.get('content-length')) > maxBytes)
    throw new RangeError('Manifest exceeds size limit');
  const reader = response.body?.getReader();
  let text;
  if (reader) {
    let size = 0;
    const chunks = [],
      decoder = new TextDecoder();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxBytes)
          throw new RangeError('Manifest exceeds size limit');
        chunks.push(decoder.decode(value, { stream: true }));
      }
      text = chunks.join('') + decoder.decode();
    } finally {
      await reader.cancel();
      reader.releaseLock();
    }
  } else text = await response.text();
  if (new TextEncoder().encode(text).byteLength > maxBytes)
    throw new RangeError('Manifest exceeds size limit');
  return parseManifest(JSON.parse(text), config);
}

export function safeURL(value, base = 'https://example.invalid/') {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value, base);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export function renderEntry(entry, document) {
  const article = document.createElement('article');
  article.slot = 'content';
  const text = (tag, value) => {
    if (value) {
      const el = document.createElement(tag);
      el.textContent = value;
      article.append(el);
    }
  };
  text('h3', entry.title ?? entry.label ?? entry.id);
  text('p', entry.description);
  const image = safeURL(entry.image, document.baseURI);
  if (image) {
    const img = document.createElement('img');
    img.src = image;
    img.alt = entry.title ?? '';
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    article.append(img);
  }
  const href = safeURL(entry.url, document.baseURI);
  if (href) {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = entry.linkLabel ?? 'Explore';
    article.append(a);
  }
  return article;
}
