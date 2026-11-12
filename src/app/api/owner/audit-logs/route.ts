import { NextRequest, NextResponse } from 'next/server';
import { tryRole } from '@/lib/auth-guard';
import { withUserContext } from '@/lib/db-session';
import { readPagination } from '@/lib/pagination';
import { jsonSafe } from '@/lib/json-safe';
import { handleDatabaseError } from '@/lib/db-errors';

export async function GET(request: NextRequest) {
  const [owner, authError] = await tryRole(request, ['owner']);
  if (authError) return authError;
  const page = readPagination(request.url, 50);
  if (!page) return NextResponse.json({ error: 'limit must be an integer 1-100 and offset a non-negative integer.' }, { status: 400 });
  try {
    const result = await withUserContext(owner!.userId, async tx => {
      const [logs, ownerEvents, moderationEvents] = await Promise.all([
        tx.$queryRaw`
          SELECT id, actor_user_id, actor_user_email, action, entity_type, entity_id,
            ip_address, user_agent, created_at, details
          FROM (
            SELECT id::text, actor_user_id, actor_user_email, action, entity_type, entity_id,
              ip_address, user_agent, created_at, details, id AS audit_order
            FROM public.audit_logs
            UNION ALL
            SELECT 'moderation:' || m.id, m.admin_id, u.email,
              CASE WHEN m.action = 'SUSPEND' THEN 'HIDE' ELSE m.action END,
              'listings', m.listing_id::text, NULL, NULL, m.created_at,
              jsonb_build_object(
                'reason', COALESCE(m.moderator_comment, m.reason_code),
                'listingReference', l.listing_no,
                'before', CASE WHEN m.action = 'SUSPEND' THEN 'APPROVED'
                  WHEN m.action IN ('APPROVE', 'REJECT', 'REQUEST_REVISION') THEN 'PENDING' END,
                'after', CASE m.action WHEN 'APPROVE' THEN 'APPROVED' WHEN 'REJECT' THEN 'REJECTED'
                  WHEN 'REQUEST_REVISION' THEN 'REVISION_REQUIRED' WHEN 'SUSPEND' THEN 'HIDDEN' END
              ), NULL
            FROM public.moderation_actions m
            LEFT JOIN public.users u ON u.id = m.admin_id
            JOIN public.listings l ON l.id = m.listing_id
          ) events
          ORDER BY created_at DESC, audit_order DESC NULLS LAST, id DESC
          LIMIT ${page.limit} OFFSET ${page.offset}
        `,
        tx.audit_logs.count(),
        tx.moderation_actions.count(),
      ]);
      return { logs, total: ownerEvents + moderationEvents };
    });
    return NextResponse.json(jsonSafe({ ...result, ...page }), { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) { return handleDatabaseError(error); }
}
