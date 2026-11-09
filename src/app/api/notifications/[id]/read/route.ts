import { NextRequest, NextResponse } from 'next/server';
import { tryAuth } from '@/lib/auth-guard';
import { withUserContext } from '@/lib/db-session';
import { handleDatabaseError } from '@/lib/db-errors';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const [user, authError] = await tryAuth(request);
  if (authError) return authError;
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return NextResponse.json({ error: 'Invalid notification ID.' }, { status: 400 });
  }
  try {
    const result = await withUserContext(user!.userId, async tx => {
      const where = { id, userId: user!.userId };
      if (!await tx.notification.findFirst({ where, select: { id: true } })) return null;
      await tx.notification.updateMany({ where: { ...where, isRead: false }, data: { isRead: true, read_at: new Date() } });
      return { unreadCount: await tx.notification.count({ where: { userId: user!.userId, isRead: false } }) };
    });
    return result
      ? NextResponse.json({ message: 'Notification marked read', ...result }, { headers: { 'Cache-Control': 'no-store' } })
      : NextResponse.json({ error: 'Notification not found' }, { status: 404 });
  } catch (error) { return handleDatabaseError(error); }
}
