import { NextResponse } from 'next/server';
import { describeListingLocations } from '@/lib/listing-location-read';
import { prisma } from '@/lib/prisma';
import { handleDatabaseError } from '@/lib/db-errors';

/** GET /api/locations — ดึงทำเลทั้งหมด (ไม่ต้อง Login) */
export async function GET() {
  try {
    const locations = await prisma.location.findMany({
      orderBy: { id: 'asc' },
    });

    const labeled = await describeListingLocations(prisma, locations.map(locations => ({ locations })));
    const formatted = labeled.map(({ locations: l }, index) => ({
      ...l,
      name: l.location_type === "subdistrict" ? locations[index].name : l.name,
      displayName: l.name,
      id: Number(l.id),
      parentId: l.parentId ? Number(l.parentId) : null,
    }));

    return NextResponse.json({ locations: formatted });
  } catch (error) {
    return handleDatabaseError(error);
  }
}
