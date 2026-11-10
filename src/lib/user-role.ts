import type { Prisma } from '@prisma/client';

export async function assignUserRole(tx: Prisma.TransactionClient, userId: string, roleId: number, assignedBy: string | null = null) {
  const [assignment] = await tx.$queryRaw<Array<{ assignedAt: Date }>>`
    SELECT public.assign_user_role(${userId}::uuid, ${roleId}::integer, ${assignedBy}::uuid) AS "assignedAt"
  `;
  return { userId, roleId, assignedAt: assignment.assignedAt, assigned_by: assignedBy };
}
