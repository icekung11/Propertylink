import { createHash } from 'node:crypto';
import type { Language } from './preferences';

export type ListingText = { title: string; description: string };
export function listingSourceHash(source: ListingText): string {
  return createHash('sha256').update(JSON.stringify([source.title, source.description])).digest('hex');
}

export function storedListingTranslation(value: unknown, source: ListingText, language: Language): ListingText | null {
  if (!value || typeof value !== 'object') return null;
  const bundle = value as Record<string, unknown>;
  if (bundle.version !== 1 || bundle.sourceHash !== listingSourceHash(source)) return null;
  const text = bundle[language];
  if (!text || typeof text !== 'object') return null;
  const translation = text as Record<string, unknown>;
  if (typeof translation.title !== 'string' || !translation.title.trim() || translation.title.length > 2000 ||
    typeof translation.description !== 'string' || translation.description.length > 80000 ||
    (source.description.trim() && !translation.description.trim())) return null;
  return { title: translation.title, description: source.description ? translation.description : '' };
}
type Entry = { value: ListingText; expires: number };
const cache = new Map<string, Entry>();
const pending = new Map<string, Promise<ListingText>>();
const MAX_ENTRIES = 200;
const TTL = 60 * 60 * 1000;

export function translationConfigured(): boolean {
  return Boolean(process.env.LISTING_TRANSLATION_URL && process.env.LISTING_TRANSLATION_TOKEN);
}

export async function translateListingText(source: ListingText, language: Language): Promise<ListingText> {
  const url = process.env.LISTING_TRANSLATION_URL;
  const token = process.env.LISTING_TRANSLATION_TOKEN;
  if (!url || !token) throw new Error('Translation unavailable');
  const endpoint = new URL(url);
  if (endpoint.username || endpoint.password || (endpoint.protocol !== 'https:' &&
    !(process.env.NODE_ENV !== 'production' && endpoint.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(endpoint.hostname)))) {
    throw new Error('Translation unavailable');
  }
  // Content rather than listing ID invalidates translations immediately after edits.
  const key = createHash('sha256').update(JSON.stringify([url, language, source])).digest('hex');
  const stored = cache.get(key);
  if (stored && stored.expires > Date.now()) return stored.value;
  if (pending.has(key)) return pending.get(key)!;
  if (pending.size >= 12) throw new Error('Translation busy');
  const task = (async () => {
    const response = await fetch(url, {
      method: 'POST', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(20000),
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ sourceLanguage: 'auto', targetLanguage: language, title: source.title, description: source.description }),
    });
    if (!response.ok) throw new Error('Translation unavailable');
    const data: unknown = await response.json();
    if (!data || typeof data !== 'object') throw new Error('Invalid translation');
    const text = data as Record<string, unknown>;
    if (typeof text.title !== 'string' || (source.title.trim() && !text.title.trim()) || text.title.length > 2000 ||
      typeof text.description !== 'string' || (source.description.trim() && !text.description.trim()) || text.description.length > 80000) {
      throw new Error('Invalid translation');
    }
    const value = { title: text.title, description: source.description ? text.description : '' };
    if (cache.size >= MAX_ENTRIES) cache.delete(cache.keys().next().value!);
    cache.set(key, { value, expires: Date.now() + TTL });
    return value;
  })();
  pending.set(key, task);
  try { return await task; }
  finally { pending.delete(key); }
}
