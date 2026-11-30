import { prisma } from '@/lib/prisma';
import { AdminPayload, getAdminSession } from '@/lib/auth';

export type StaffRole =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'ORDER_MANAGER'
  | 'KITCHEN_STAFF'
  | 'DELIVERY_MANAGER';

export type Permission =
  | 'VIEW_DASHBOARD'
  | 'MANAGE_ORDERS'
  | 'UPDATE_KITCHEN_PREP'
  | 'MANAGE_DELIVERY'
  | 'MANAGE_PRODUCTS'
  | 'MANAGE_CUSTOMERS'
  | 'MANAGE_MARKETING'
  | 'VIEW_FINANCE'
  | 'MANAGE_SETTINGS'
  | 'MANAGE_STAFF';

const ROLE_PERMISSIONS: Record<StaffRole, Permission[]> = {
  SUPER_ADMIN: [
    'VIEW_DASHBOARD',
    'MANAGE_ORDERS',
    'UPDATE_KITCHEN_PREP',
    'MANAGE_DELIVERY',
    'MANAGE_PRODUCTS',
    'MANAGE_CUSTOMERS',
    'MANAGE_MARKETING',
    'VIEW_FINANCE',
    'MANAGE_SETTINGS',
    'MANAGE_STAFF',
  ],
  ADMIN: [
    'VIEW_DASHBOARD',
    'MANAGE_ORDERS',
    'UPDATE_KITCHEN_PREP',
    'MANAGE_DELIVERY',
    'MANAGE_PRODUCTS',
    'MANAGE_CUSTOMERS',
    'MANAGE_MARKETING',
    'VIEW_FINANCE',
    'MANAGE_SETTINGS',
  ],
  ORDER_MANAGER: ['VIEW_DASHBOARD', 'MANAGE_ORDERS', 'MANAGE_CUSTOMERS'],
  KITCHEN_STAFF: ['UPDATE_KITCHEN_PREP'],
  DELIVERY_MANAGER: ['VIEW_DASHBOARD', 'MANAGE_DELIVERY', 'MANAGE_ORDERS'],
};

export function hasPermission(role: string, permission: Permission): boolean {
  const perms = ROLE_PERMISSIONS[role as StaffRole];
  if (!perms) return false;
  return perms.includes(permission);
}

export async function requirePermission(permission: Permission): Promise<AdminPayload | null> {
  const session = await getAdminSession();
  if (!session) return null;
  if (!hasPermission(session.role, permission)) return null;
  return session;
}

export async function logAdminAudit(
  actor: AdminPayload,
  action: string,
  targetId?: string,
  details?: string
) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        action,
        targetId: targetId || null,
        details: details || null,
      },
    });
  } catch (err) {
    console.error('Audit log error:', err);
  }
}
