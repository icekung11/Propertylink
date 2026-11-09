import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const WINDOW_SECONDS = 30 * 60;
const attempts = new Map<string, { count: number; expires: number }>();
function allowView(key: string): boolean {
  const now = Date.now();
  for (const [stored, value] of attempts) if (value.expires <= now) attempts.delete(stored);
  const state = attempts.get(key) ?? { count: 0, expires: now + 60000 };
  if (state.count >= 30 || (!attempts.has(key) && attempts.size >= 2000)) return false;
  state.count++; attempts.set(key, state); return true;
}
function signature(id: string, timestamp: string, secret: string) {
  return createHmac('sha256', secret).update(`listing-view:${id}:${timestamp}`).digest('hex');
}
function recentlyViewed(value: string | undefined, id: string, secret: string): boolean {
  if (!value) return false;
  const [timestamp, received, extra] = value.split('.');
  if (extra || !/^\d{10}$/.test(timestamp) || !/^[0-9a-f]{64}$/.test(received ?? '')) return false;
  const age = Math.floor(Date.now() / 1000) - Number(timestamp);
  return age >= 0 && age < WINDOW_SECONDS && timingSafeEqual(Buffer.from(received, 'hex'), Buffer.from(signature(id, timestamp, secret), 'hex'));
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return NextResponse.json({ error: 'Invalid listing ID.' }, { status: 400 });
  const secret = process.env.AUTH_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) return NextResponse.json({ error: 'View tracking is unavailable.' }, { status: 503 });
  const cookie = `propertylink_view_${id}`;
  try {
    const counted = !recentlyViewed(request.cookies.get(cookie)?.value, id, secret);
    if (counted && !allowView(request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown')) {
      return NextResponse.json({ error: 'Please try again later.' }, { status: 429, headers: { 'Retry-After': '60', 'Cache-Control': 'no-store' } });
    }
    const listing = await prisma.$transaction(async tx => {
      if (counted) {
        const result = await tx.listing.updateMany({ where: { id, status: 'APPROVED' }, data: { viewCount: { increment: 1 } } });
        if (!result.count) return null;
      }
      return tx.listing.findFirst({ where: { id, status: 'APPROVED' }, select: { viewCount: true } });
    });
    if (!listing) return NextResponse.json({ error: 'Listing not found.' }, { status: 404 });
    const response = NextResponse.json({ viewCount: listing.viewCount, counted }, { headers: { 'Cache-Control': 'private, no-store' } });
    if (counted) {
      const timestamp = String(Math.floor(Date.now() / 1000));
      response.cookies.set(cookie, `${timestamp}.${signature(id, timestamp, secret)}`, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: WINDOW_SECONDS, path: `/api/listings/${id}/view` });
    }
    return response;
  } catch { return NextResponse.json({ error: 'Unable to record view.' }, { status: 503 }); }
}
