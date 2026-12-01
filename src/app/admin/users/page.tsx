import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { requireAdmin } from '@/lib/auth/admin';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import UsersManagerClient from './UsersManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const session = await requireAdmin(['SUPER_ADMIN']);

  let users: any[] = [];
  const client = getServiceRoleClient();
  if (client) {
    const { data } = await client
      .from('profiles')
      .select('id, email, full_name, role, created_at')
      .order('created_at', { ascending: false });
    if (data) users = data;
  }

  return (
    <div className="flex flex-col md:flex-row w-full min-h-screen bg-gray-50">
      <AdminSidebar userRole={session.role} userEmail={session.email} />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          title="Staff Roles & Access Control"
          subtitle="Manage Role-Based Access Control (SUPER_ADMIN, ADMIN, EDITOR) with Supabase Auth"
        />

        <div className="p-6 sm:p-8 max-w-5xl space-y-6">
          <UsersManagerClient initialUsers={users} currentUserId={session.id} />
        </div>
      </div>
    </div>
  );
}
