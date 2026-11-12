import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { translateListingText, translationConfigured, storedListingTranslation } from '@/lib/listing-translation';

const requests = new Map<string, { count: number; expires: number }>();
function allowRequest(key: string): boolean {
  const now = Date.now();
  for (const [ip, state] of requests) if (state.expires <= now) requests.delete(ip);
  const current = requests.get(key) ?? { count: 0, expires: now + 60000 };
  if (current.count >= 60 || (!requests.has(key) && requests.size >= 2000)) return false;
  current.count++;
  requests.set(key, current);
  return true;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const language = request.nextUrl.searchParams.get('language');
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) || !['th', 'en'].includes(language ?? '')) {
    return NextResponse.json({ error: 'Invalid translation request.' }, { status: 400 });
  }
  const unavailable = () => NextResponse.json({ error: 'Listing translation is temporarily unavailable.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  try {
    // No arbitrary client text or drafts can be submitted to the paid translation provider.
    const listing = await prisma.listing.findFirst({ where: { id, status: 'APPROVED' }, select: { title: true, description: true, contentTranslations: true } });
    if (!listing) return NextResponse.json({ error: 'Listing not found.' }, { status: 404 });
    const source = { title: listing.title, description: listing.description ?? '' };
    const stored = storedListingTranslation(listing.contentTranslations, source, language as 'th' | 'en');
    if (stored) return NextResponse.json({ translation: stored, language, source: 'stored' }, { headers: { 'Cache-Control': 'no-store' } });
    const original = () => NextResponse.json({ translation: source, language, source: 'original' }, { headers: { 'Cache-Control': 'no-store' } });
    if (!translationConfigured()) return original();
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
    if (!allowRequest(ip)) return NextResponse.json({ error: 'Please try again later.' }, { status: 429, headers: { 'Retry-After': '60', 'Cache-Control': 'no-store' } });
    try {
      const translation = await translateListingText(source, language as 'th' | 'en');
      return NextResponse.json({ translation, language, source: 'automatic' }, { headers: { 'Cache-Control': 'no-store' } });
    } catch {
      return original();
    }
  } catch { return unavailable(); }
}
