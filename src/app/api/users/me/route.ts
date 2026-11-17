import { NextRequest, NextResponse } from 'next/server';
import { authCookieOptions, tryAuth } from '@/lib/auth-guard';
import { withUserContext } from '@/lib/db-session';

export async function GET(request: NextRequest) {
  const [user, error] = await tryAuth(request);
  if (error) {
    if (error.status === 401 && request.nextUrl.searchParams.get('session') === 'optional') {
      return NextResponse.json({ user: null }, { headers: { 'Cache-Control': 'private, no-store' } });
    }
    return error;
  }
  const profile = await withUserContext(user!.userId, tx => tx.user.findUnique({ where: { id: user!.userId }, select: { id: true, email: true, firstName: true, lastName: true, phone: true, status: true, kyc_status: true, createdAt: true, role: { select: { code: true } } } }));
  if (!profile) return NextResponse.json({ error: 'User not found' }, { status: 404 });
  return NextResponse.json({
    user: {
      id: profile.id,
      email: profile.email,
      firstName: profile.firstName,
      lastName: profile.lastName,
      phone: profile.phone,
      status: profile.status,
      kycStatus: profile.kyc_status,
      createdAt: profile.createdAt,
      roles: profile.role ? [profile.role.code.toUpperCase()] : [],
    },
  });
}
export async function PUT(request: NextRequest) {
  const [user, error] = await tryAuth(request); if (error) return error;
  try { const body = await request.json(); const data: { firstName?: string; lastName?: string } = {};
    if (typeof body.firstName === 'string') data.firstName = body.firstName.trim(); if (typeof body.lastName === 'string') data.lastName = body.lastName.trim();
    if (!Object.keys(data).length || Object.values(data).some(v => !v || v.length > 100)) return NextResponse.json({ error: 'Provide a non-empty firstName or lastName up to 100 characters' }, { status: 400 });
    const updated = await withUserContext(user!.userId, tx => tx.user.update({ where: { id: user!.userId }, data, select: { id: true, email: true, firstName: true, lastName: true, phone: true } })); return NextResponse.json({ user: updated });
  } catch { return NextResponse.json({ error: 'Unable to update profile' }, { status: 400 }); }
}
export async function DELETE(request: NextRequest) {
  const [user, error] = await tryAuth(request);
  if (error) return error;
  const { userId, tokenVersion } = user!;
  try {
    const closed = await withUserContext(userId, async tx => {
      const now = new Date();
      const account = await tx.user.updateMany({
        where: { id: userId, status: 'active', deleted_at: null, token_version: tokenVersion },
        data: { deleted_at: now, status: 'inactive', token_version: { increment: 1 } },
      });
      if (!account.count) return false;
      await tx.listing.updateMany({
        where: { sellerId: userId, status: { in: ['APPROVED', 'PENDING'] } },
        data: { status: 'CLOSED', closed_at: now },
      });
      return true;
    });
    if (!closed) return NextResponse.json({ error: 'Unable to close account.' }, { status: 409 });
    const response = NextResponse.json({ message: 'Account deactivated' });
    response.cookies.set('propertylink_session', '', { ...authCookieOptions(), maxAge: 0 });
    return response;
  } catch {
    return NextResponse.json({ error: 'Unable to close account.' }, { status: 500 });
  }
}
