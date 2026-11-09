import { NextResponse } from 'next/server';

// Keep the existing URL explicit for older clients; currency conversion is retired.
export async function GET() {
  return NextResponse.json({ error: 'Currency conversion is no longer available. Prices use THB only.' }, { status: 410 });
}
