import { NextRequest, NextResponse } from "next/server"
import { tryRole } from "@/lib/auth-guard"
import { withUserContext } from "@/lib/db-session"
import { handleDatabaseError } from "@/lib/db-errors"
import { MODERATION_PERMISSIONS } from "@/lib/admin-permissions"

export async function GET(request: NextRequest) {
  const [owner, authError] = await tryRole(request, ["owner"])
  if (authError) return authError
  try {
    const admins = await withUserContext(owner!.userId, async tx => {
      const [assignments, grants] = await Promise.all([
        tx.userRole.findMany({ where: { role: { code: "admin" }, user: { deleted_at: null } },
          select: { assignedAt: true, user: { select: { id: true, firstName: true, lastName: true, email: true, status: true, createdAt: true } } },
          orderBy: { assignedAt: "desc" } }),
        tx.role_permissions.findMany({ where: { roles: { code: "admin" }, permissions: { code: { in: [...MODERATION_PERMISSIONS] } } }, include: { permissions: { select: { code: true } } } }),
      ]);
      const permissions = grants.map(grant => grant.permissions.code);
      return assignments.map(assignment => ({ ...assignment.user, assignedAt: assignment.assignedAt, permissions }));
    });
    return NextResponse.json({ admins }, { headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    return handleDatabaseError(error)
  }
}

export async function POST(request: NextRequest) {
  const [owner, authError] = await tryRole(request, ["owner"])
  if (authError) return authError

  try {
    const body = await request.json()
    const targetUserId = typeof body.userId === "string" ? body.userId : ""
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(targetUserId)) {
      return NextResponse.json({ error: "A valid userId is required." }, {
        status: 400,
      })
    }
    if (targetUserId === owner!.userId) {
      return NextResponse.json(
        {
          error: "An Owner cannot assign the Admin role to their own account.",
        },
        { status: 400 },
      )
    }

    const result = await withUserContext(owner!.userId, async (tx) => {
      await tx.$queryRaw`SELECT id FROM users WHERE id=${targetUserId}::uuid FOR UPDATE`;
      const [target, adminRole] = await Promise.all([
        tx.user.findFirst({
          where: {
            id: targetUserId,
            status: "active",
            deleted_at: null,
            userRoles: { none: { role: { code: "owner" } } },
          },
          select: { id: true, userRoles: { select: { role: { select: { code: true } } } } },
        }),
        tx.role.findUnique({ where: { code: "admin" } }),
      ])
      if (!target) return { error: "USER_NOT_FOUND" as const }
      if (!adminRole) return { error: "ADMIN_ROLE_MISSING" as const }
      if (target.userRoles.some(item => item.role.code === "admin")) return { error: "ALREADY_ADMIN" as const }

      // Enforce one role at a time and invalidate existing sessions after assignment.
      await tx.userRole.deleteMany({ where: { userId: targetUserId } })
      const assigned = await tx.userRole.create({
        data: {
          userId: targetUserId,
          roleId: adminRole.id,
          assigned_by: owner!.userId,
        },
      })
      await tx.user.update({
        where: { id: targetUserId },
        data: { token_version: { increment: 1 } },
      })
      await tx.audit_logs.create({ data: { actor_user_id: owner!.userId, actor_user_email: owner!.email,
        action: "ADMIN_ROLE_ASSIGNED", entity_type: "users", entity_id: targetUserId,
        details: { before: target.userRoles[0]?.role.code ?? 'unassigned', after: 'admin' } } });
      return { assigned }
    })

    if ("error" in result) {
      if (result.error === "ALREADY_ADMIN") return NextResponse.json({ error: "This account is already an Admin." }, { status: 409 });
      if (result.error === "ADMIN_ROLE_MISSING")
        return NextResponse.json({ error: "Admin role is not configured." }, {
          status: 500,
        })
      return NextResponse.json({ error: "Active user not found." }, {
        status: 404,
      })
    }
    return NextResponse.json({ admin: result.assigned }, { status: 201 })
  } catch (error) {
    return handleDatabaseError(error)
  }
}
