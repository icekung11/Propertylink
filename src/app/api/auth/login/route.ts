import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { authCookieOptions, createAuthToken } from '@/lib/auth-guard';

import { hashPassword, verifyPassword, passwordNeedsUpgrade } from "@/lib/password";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!email || !password || password.length > 200) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }
    if (!process.env.AUTH_SECRET || Buffer.byteLength(process.env.AUTH_SECRET, 'utf8') < 32) {
      return NextResponse.json({ error: 'Authentication is not configured on this server.' }, { status: 503 });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { userRoles: { include: { role: true } } },
    });
    if (!user) return NextResponse.json({ error: 'Email or password is incorrect.' }, { status: 401 });

    const validPassword = await verifyPassword(password, user.password_hash);
    if (!validPassword) return NextResponse.json({ error: 'Email or password is incorrect.' }, { status: 401 });
    if (user.status !== 'active' || user.deleted_at) {
      return NextResponse.json({ error: 'This account is not available for sign in.' }, { status: 403 });
    }

    const roles = user.userRoles.map(({ role }) => role.code.toLowerCase());
    if (roles.length !== 1 || !['owner', 'admin', 'seller', 'buyer'].includes(roles[0])) {
      return NextResponse.json({ error: 'Account role is not configured correctly.' }, { status: 403 });
    }
    const primaryRole = roles[0];

    const upgradedHash = passwordNeedsUpgrade(user.password_hash) ? await hashPassword(password) : undefined;
    const updated = await prisma.user.updateMany({
      where: { id: user.id, password_hash: user.password_hash, token_version: user.token_version },
      data: {
        last_login_at: new Date(),
        ...(upgradedHash ? { password_hash: upgradedHash } : {}),
      },
    });
    if (!updated.count) return NextResponse.json({ error: "Account credentials changed. Please sign in again." }, { status: 401 });
    const token = createAuthToken({
      id: user.id,
      email: user.email,
      primaryRole,
      tokenVersion: user.token_version,
    });
    const response = NextResponse.json({
      message: 'Signed in successfully.',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        status: user.status,
        roles: [primaryRole.toUpperCase()],
        primaryRole: primaryRole.toUpperCase(),
        isPhoneVerified: !!user.phone_verified_at,
      },
    });
    response.cookies.set('propertylink_session', token, authCookieOptions());
    return response;
  } catch {
    return NextResponse.json({ error: 'Unable to sign in right now.' }, { status: 503 });
  }
}
