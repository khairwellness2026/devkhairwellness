import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { UserRole } from '@/types';

export interface AdminSession {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

const VALID_ROLES: UserRole[] = ['SUPER_ADMIN', 'ADMIN', 'EDITOR'];
const ROLE_RANK: Record<UserRole, number> = {
  SUPER_ADMIN: 3,
  ADMIN: 2,
  EDITOR: 1,
};

function pickHighestRole(roles: Array<string | null | undefined>): UserRole | null {
  let best: UserRole | null = null;
  for (const r of roles) {
    if (r && VALID_ROLES.includes(r as UserRole)) {
      const typed = r as UserRole;
      if (!best || ROLE_RANK[typed] > ROLE_RANK[best]) {
        best = typed;
      }
    }
  }
  return best;
}

/**
 * Verifies the current Supabase Auth session via getUser() and loads the user's
 * verified administrative role from profiles / user_roles.
 * Returns null if unauthenticated or not assigned an authorized staff role.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user || !user.email) {
      return null;
    }

    const serviceClient = getServiceRoleClient();
    const db = serviceClient || supabase;

    const [{ data: profile }, { data: roleRows }] = await Promise.all([
      db.from('profiles').select('role, full_name').eq('id', user.id).maybeSingle(),
      db.from('user_roles').select('role').eq('user_id', user.id),
    ]);

    const candidateRoles: Array<string | null | undefined> = [
      profile?.role,
      ...(Array.isArray(roleRows) ? roleRows.map((r: any) => r.role) : []),
    ];

    const role = pickHighestRole(candidateRoles);
    if (!role) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      fullName: profile?.full_name || user.email.split('@')[0] || 'Staff',
      role,
    };
  } catch (err) {
    console.error('Admin session verification failed:', err);
    return null;
  }
}

/**
 * Guard for Admin Server Components / pages.
 * Redirects unauthenticated visitors to /admin/login and under-privileged users to /admin/dashboard.
 */
export async function requireAdmin(
  allowedRoles: UserRole[] = ['SUPER_ADMIN', 'ADMIN', 'EDITOR']
): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }
  if (!allowedRoles.includes(session.role)) {
    redirect('/admin/dashboard');
  }
  return session;
}

/**
 * Guard for Admin API Route Handlers.
 * Returns either `{ session }` or `{ errorResponse }` (401 or 403).
 */
export async function requireAdminApi(
  allowedRoles: UserRole[] = ['SUPER_ADMIN', 'ADMIN', 'EDITOR']
): Promise<{ session: AdminSession; errorResponse: null } | { session: null; errorResponse: NextResponse }> {
  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json({ error: 'Authentication required' }, { status: 401 }),
    };
  }
  if (!allowedRoles.includes(session.role)) {
    return {
      session: null,
      errorResponse: NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 }),
    };
  }
  return { session, errorResponse: null };
}

/**
 * Records an administrative operation in public.admin_activity_logs.
 */
export async function logAdminActivity(params: {
  userId?: string | null;
  userEmail?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  try {
    const client = getServiceRoleClient();
    if (!client) return;

    await client.from('admin_activity_logs').insert({
      user_id: params.userId || null,
      user_email: params.userEmail || null,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId || null,
      metadata: params.metadata || {},
    });
  } catch (err) {
    console.error('Failed to record admin activity log:', err);
  }
}
