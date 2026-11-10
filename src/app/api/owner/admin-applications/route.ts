import { NextRequest, NextResponse } from 'next/server';
import { tryRole } from '@/lib/auth-guard';
import { withUserContext } from '@/lib/db-session';
import { assignUserRole } from '@/lib/user-role';
import { handleDatabaseError } from '@/lib/db-errors';

export async function GET(request: NextRequest) {
  const [owner, error] = await tryRole(request, ['owner']);
  if (error) return error;
  try {
    const applications = await withUserContext(owner!.userId, tx => tx.$queryRaw`
      SELECT id,email,phone,first_name,last_name,status,created_at,reviewed_at,rejection_reason
      FROM admin_applications WHERE status IN ('pending','approved','rejected') ORDER BY created_at DESC`);
    return NextResponse.json({ applications });
  } catch (failure) { return handleDatabaseError(failure); }
}

export async function POST(request: NextRequest) {
  const [owner, error] = await tryRole(request, ['owner']);
  if (error) return error;
  try {
    const { id, action, reason } = await request.json();
    if (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) || !['approve','reject'].includes(action) ||
      (action === 'reject' && (typeof reason !== 'string' || !reason.trim() || reason.length > 1000))) {
      return NextResponse.json({ error: 'Invalid application decision.' }, { status: 400 });
    }
    const result = await withUserContext(owner!.userId, async tx => {
      const [application] = await tx.$queryRaw<Array<{
        id: string; email: string; phone: string; first_name: string; last_name: string;
        password_hash: string | null; status: string; phone_verified_at: Date | null; consent_at: Date;
      }>>`SELECT * FROM admin_applications WHERE id=${id}::uuid FOR UPDATE`;
      if (!application || application.status !== 'pending' || !application.phone_verified_at) return false;
      let userId: string | null = null;
      if (action === 'approve') {
        if (!application.password_hash) throw new Error('Missing application password');
        const role = await tx.role.findUniqueOrThrow({ where: { code: 'admin' } });
        const user = await tx.user.create({ data: {
          email: application.email, phone: application.phone, firstName: application.first_name,
          lastName: application.last_name, password_hash: application.password_hash, status: 'active',
          phone_verified_at: application.phone_verified_at, pdpa_accepted_at: application.consent_at,
        } });
        userId = user.id;
        await assignUserRole(tx, userId, role.id, owner!.userId);
      }
      const status = action === 'approve' ? 'approved' : 'rejected';
      const rejection = action === 'reject' ? reason.trim() : null;
      await tx.$executeRaw`UPDATE admin_applications SET status=${status}, reviewed_at=now(),
        reviewed_by=${owner!.userId}::uuid, rejection_reason=${rejection}, user_id=${userId}::uuid,
        password_hash=NULL WHERE id=${id}::uuid`;
      if (userId) {
        await tx.$executeRaw`INSERT INTO user_consents (user_id, consent_type, version, is_accepted, accepted_at)
          SELECT ${userId}::uuid, consent_type, '1.0', true, a.consent_at
          FROM admin_applications a
          CROSS JOIN (VALUES ('terms_of_service'), ('pdpa')) AS accepted(consent_type)
          WHERE a.id = ${id}::uuid`;
      }
      await tx.audit_logs.create({ data: { actor_user_id: owner!.userId, actor_user_email: owner!.email,
        action: action === 'approve' ? 'ADMIN_APPLICATION_APPROVED' : 'ADMIN_APPLICATION_REJECTED',
        entity_type: 'admin_applications', entity_id: id,
        details: { before: 'Pending', after: action === 'approve' ? 'Approved' : 'Rejected', reason: rejection } } });
      return true;
    });
    return result ? NextResponse.json({ success: true }) : NextResponse.json({ error: 'Application is no longer pending.' }, { status: 409 });
  } catch (failure) { return handleDatabaseError(failure); }
}
