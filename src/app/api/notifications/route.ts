import { NextRequest, NextResponse } from 'next/server';
import { tryAuth } from '@/lib/auth-guard';
import { withUserContext } from '@/lib/db-session';
import { readPagination } from '@/lib/pagination';
import { handleDatabaseError } from '@/lib/db-errors';

export async function GET(request: NextRequest) {
  const [user, authError] = await tryAuth(request);
  if (authError) return authError;
  const page = readPagination(request.url);
  if (!page) return NextResponse.json({ error: 'limit must be an integer 1-100 and offset a non-negative integer.' }, { status: 400 });
  try {
    const result = await withUserContext(user!.userId, async tx => {
      const where = { userId: user!.userId };
      const [notifications, total, unreadCount] = await Promise.all([
        tx.notification.findMany({ where, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: page.limit, skip: page.offset }),
        tx.notification.count({ where }),
        tx.notification.count({ where: { ...where, isRead: false } }),
      ]);
      return { notifications, total, unreadCount };
    });
    return NextResponse.json({ ...result, ...page }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return handleDatabaseError(error); }
}
