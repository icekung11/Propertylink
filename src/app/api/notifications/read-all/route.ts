import { NextRequest, NextResponse } from 'next/server';
import { tryAuth } from '@/lib/auth-guard';
import { withUserContext } from '@/lib/db-session';
import { handleDatabaseError } from '@/lib/db-errors';

export async function PUT(request: NextRequest) {
  const [user, authError] = await tryAuth(request);
  if (authError) return authError;
  try {
    const result = await withUserContext(user!.userId, async tx => {
      const readAt = new Date();
      const updated = await tx.notification.updateMany({
        where: { userId: user!.userId, isRead: false, createdAt: { lte: readAt } },
        data: { isRead: true, read_at: readAt },
      });
      return { updated: updated.count, unreadCount: await tx.notification.count({ where: { userId: user!.userId, isRead: false } }) };
    });
    return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return handleDatabaseError(error); }
}
