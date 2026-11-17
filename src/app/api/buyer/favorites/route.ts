import { describeListingLocations } from "@/lib/listing-location-read"
import { NextRequest, NextResponse } from 'next/server';
import { tryRole } from '@/lib/auth-guard';
import { withUserContext } from '@/lib/db-session';
import { jsonSafe } from '@/lib/json-safe';
import { publicListing } from '@/lib/public-listing';

export async function GET(request: NextRequest) {
  const [user, authError] = await tryRole(request, ['buyer']);
  if (authError) return authError;
  const search = new URL(request.url).searchParams;
  const limit = search.has('limit') ? Number(search.get('limit')) : 20;
  const offset = search.has('offset') ? Number(search.get('offset')) : 0;
  if (!Number.isInteger(limit) || limit < 1 || limit > 100 || !Number.isInteger(offset) || offset < 0) {
    return NextResponse.json({ error: 'limit must be 1-100 and offset must be a non-negative integer.' }, { status: 400 });
  }

  const listings = await withUserContext(user!.userId, async (tx) => {
    const rows = await tx.favorite.findMany({
      where: { userId: user!.userId, listing: { status: 'APPROVED' } },
      include: { listing: { include: { images: { orderBy: { sortOrder: 'asc' } }, category: true, locations: true } } },
      orderBy: [{ createdAt: 'desc' }, { listingId: 'desc' }],
      take: limit,
      skip: offset,
    });
    return describeListingLocations(tx, rows.map(row => row.listing));
  });
  return NextResponse.json(jsonSafe({ favorites: listings.map(publicListing), limit, offset }));
}
