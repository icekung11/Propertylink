import { NextRequest, NextResponse } from 'next/server';
import { tryRole } from '@/lib/auth-guard';
import { withUserContext } from '@/lib/db-session';
import { handleDatabaseError } from '@/lib/db-errors';

export async function GET(request: NextRequest) {
  const [owner, error] = await tryRole(request, ['owner']);
  if (error) return error;
  const query = (request.nextUrl.searchParams.get('query') ?? '').trim();
  if (query.length < 2 || query.length > 100) return NextResponse.json({ error: 'Enter between 2 and 100 characters.' }, { status: 400 });
  try {
    const users = await withUserContext(owner!.userId, tx => tx.user.findMany({
      where: { status: 'active', deleted_at: null, AND: [{ OR: [{ roleId: null }, { role: { isNot: { code: { in: ['owner','admin'] } } } }] }],
        OR: [{ email: { contains: query, mode: 'insensitive' } }, { firstName: { contains: query, mode: 'insensitive' } }, { lastName: { contains: query, mode: 'insensitive' } },
          { AND: query.split(/\s+/).map(term => ({ OR: [{ firstName: { contains: term, mode: 'insensitive' as const } }, { lastName: { contains: term, mode: 'insensitive' as const } }] })) }] },
      select: { id: true, firstName: true, lastName: true, email: true }, take: 10,
      orderBy: [{ firstName: 'asc' }, { id: 'asc' }],
    }));
    return NextResponse.json({ users }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (failure) { return handleDatabaseError(failure); }
}
