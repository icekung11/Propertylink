import { NextRequest, NextResponse } from 'next/server';
import { tryRole } from '@/lib/auth-guard';
import { withUserContext } from '@/lib/db-session';
import { handleDatabaseError } from '@/lib/db-errors';
import { readPagination } from '@/lib/pagination';
import { REPORT_ACTIONS, REPORT_STATUSES } from '@/lib/admin-reports';

export async function GET(request: NextRequest) {
  const [admin, error] = await tryRole(request, ['admin', 'owner']);
  if (error) return error;
  const daysValue = request.nextUrl.searchParams.get('days') ?? '30';
  const page = readPagination(request.url, 10);
  if (!['7', '30', '90'].includes(daysValue) || !page) {
    return NextResponse.json({ error: 'Use days=7, 30 or 90 and valid pagination.' }, { status: 400 });
  }
  const days = Number(daysValue);
  // Calendar days in Thailand, including today. Do not use the server's local timezone.
  const dayMs = 86400000, offsetMs = 7 * 3600000;
  const today = Math.floor((Date.now() + offsetMs) / dayMs) * dayMs - offsetMs;
  const start = new Date(today - (days - 1) * dayMs), end = new Date(today + dayMs);
  try {
    const report = await withUserContext(admin!.userId, async tx => {
      const where = { admin_id: admin!.userId, created_at: { gte: start, lt: end }, action: { in: [...REPORT_ACTIONS] } };
      const [statuses, actions, totalActions, recent, buckets] = await Promise.all([
        tx.listing.groupBy({ by: ['status'], where: { status: { in: [...REPORT_STATUSES] } }, _count: { _all: true } }),
        tx.moderation_actions.groupBy({ by: ['action'], where, _count: { _all: true } }),
        tx.moderation_actions.count({ where }),
        tx.moderation_actions.findMany({ where, orderBy: [{ created_at: 'desc' }, { id: 'desc' }], take: page.limit, skip: page.offset,
          select: { id: true, action: true, moderator_comment: true, created_at: true,
            users: { select: { firstName: true, lastName: true } },
            listings: { select: { id: true, title: true, listingNo: true, status: true } } } }),
        tx.$queryRaw<Array<{ date: string; total: number }>>`
          SELECT to_char(created_at AT TIME ZONE 'Asia/Bangkok', 'YYYY-MM-DD') AS date, count(*)::int AS total
          FROM moderation_actions WHERE admin_id=${admin!.userId}::uuid AND created_at>=${start} AND created_at<${end}
            AND action IN ('APPROVE','REJECT','REQUEST_REVISION','SUSPEND') GROUP BY 1 ORDER BY 1`,
      ]);
      const counts = new Map(buckets.map(row => [row.date, row.total]));
      return {
        period: { days, start, endExclusive: end, timeZone: 'Asia/Bangkok' },
        listingCounts: Object.fromEntries(REPORT_STATUSES.map(status => [status, statuses.find(row => row.status === status)?._count._all ?? 0])),
        actionCounts: Object.fromEntries(REPORT_ACTIONS.map(action => [action, actions.find(row => row.action === action)?._count._all ?? 0])),
        daily: Array.from({ length: days }, (_, index) => {
          const date = new Date(start.getTime() + offsetMs + index * dayMs).toISOString().slice(0, 10);
          return { date, total: counts.get(date) ?? 0 };
        }),
        activity: recent.map(row => ({ id: row.id, action: row.action, reason: row.moderator_comment, createdAt: row.created_at,
          moderatorName: [row.users?.firstName, row.users?.lastName].filter(Boolean).join(' ').trim() || null,
          listing: { id: row.listings.id, title: row.listings.title, reference: row.listings.listingNo, status: row.listings.status } })),
        totalActions, ...page,
      };
    });
    return NextResponse.json({ report }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (failure) { return handleDatabaseError(failure); }
}
