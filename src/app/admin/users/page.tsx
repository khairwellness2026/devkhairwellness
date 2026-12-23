import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { requireAdmin } from '@/lib/auth/admin';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { UserRole } from '@/types';
import UsersManagerClient from './UsersManagerClient';

export const dynamic = 'force-dynamic';

interface StaffUserRecord {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  created_at?: string;
}

const VALID_ROLES: UserRole[] = ['SUPER_ADMIN', 'ADMIN', 'EDITOR'];
const ROLE_RANK: Record<UserRole, number> = {
  SUPER_ADMIN: 3,
  ADMIN: 2,
  EDITOR: 1,
};

function higherRole(a: UserRole, b: UserRole): UserRole {
  return ROLE_RANK[a] >= ROLE_RANK[b] ? a : b;
}

export default async function AdminUsersPage() {
  const session = await requireAdmin(['SUPER_ADMIN']);

  const usersMap = new Map<string, StaffUserRecord>();
  const client = getServiceRoleClient();

  if (client) {
    const [{ data: profiles }, { data: roleRows }] = await Promise.all([
      client
        .from('profiles')
        .select('id, email, full_name, role, created_at')
        .order('created_at', { ascending: false }),
      client
        .from('user_roles')
        .select('user_id, role, created_at')
        .order('created_at', { ascending: false }),
    ]);

    for (const p of profiles || []) {
      if (!p.id || !VALID_ROLES.includes(p.role as UserRole)) continue;
      usersMap.set(p.id, {
        id: p.id,
        email: p.email || '',
        full_name: p.full_name || null,
        role: p.role as UserRole,
        created_at: p.created_at,
      });
    }

    const missingProfileIds: Array<{ userId: string; role: UserRole; created_at?: string }> = [];

    for (const r of roleRows || []) {
      if (!r.user_id || !VALID_ROLES.includes(r.role as UserRole)) continue;
      const roleVal = r.role as UserRole;
      const existing = usersMap.get(r.user_id);
      if (existing) {
        existing.role = higherRole(existing.role, roleVal);
      } else {
        const queued = missingProfileIds.find((m) => m.userId === r.user_id);
        if (queued) {
          queued.role = higherRole(queued.role, roleVal);
        } else {
          missingProfileIds.push({
            userId: r.user_id,
            role: roleVal,
            created_at: r.created_at,
          });
        }
      }
    }

    if (missingProfileIds.length > 0) {
      const lookups = await Promise.all(
        missingProfileIds.map(async (item) => {
          try {
            const { data } = await client.auth.admin.getUserById(item.userId);
            const authUser = data?.user;
            return {
              id: item.userId,
              email: authUser?.email || item.userId,
              full_name:
                typeof authUser?.user_metadata?.full_name === 'string'
                  ? authUser.user_metadata.full_name
                  : null,
              role: item.role,
              created_at: authUser?.created_at || item.created_at,
            } as StaffUserRecord;
          } catch {
            return {
              id: item.userId,
              email: item.userId,
              full_name: null,
              role: item.role,
              created_at: item.created_at,
            } as StaffUserRecord;
          }
        })
      );

      for (const record of lookups) {
        usersMap.set(record.id, record);
      }
    }
  }

  const users = Array.from(usersMap.values()).sort((a, b) => {
    const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
    const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
    return tb - ta;
  });

  return (
    <div className="flex flex-col lg:flex-row w-full min-h-screen bg-gray-50">
      <AdminSidebar userRole={session.role} userEmail={session.email} />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          title="Staff Roles & Access Control"
          subtitle="Create, update, and manage staff accounts (SUPER_ADMIN, ADMIN, EDITOR) with Supabase Auth"
        />

        <div className="p-4 sm:p-6 lg:p-8 w-full max-w-5xl space-y-6">
          <UsersManagerClient initialUsers={users} currentUserId={session.id} />
        </div>
      </div>
    </div>
  );
}
