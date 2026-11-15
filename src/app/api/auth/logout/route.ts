import { NextRequest, NextResponse } from 'next/server';
import { authCookieOptions, revokeLoginSession } from '@/lib/auth-guard';

export async function POST(request: NextRequest) {
  const error = await revokeLoginSession(request);
  if (error) return error;
  const response = NextResponse.json({ message: 'Signed out.' });
  response.cookies.set('propertylink_session', '', { ...authCookieOptions(), maxAge: 0 });
  return response;
}
