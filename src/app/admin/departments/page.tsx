import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { requireAdmin } from '@/lib/auth/admin';
import { getAdminDepartmentsByLocale } from '@/services/contentService';
import DepartmentsManagerClient from './DepartmentsManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminDepartmentsPage() {
  const session = await requireAdmin();
  const byLocale = await getAdminDepartmentsByLocale();

  return (
    <div className="flex flex-col lg:flex-row w-full min-h-screen bg-gray-50">
      <AdminSidebar userRole={session.role} userEmail={session.email} />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          title="Departments & Clinical Specialities"
          subtitle="Manage departments, icons, ordering, SEO metadata, multilingual translations, and publication states"
        />

        <div className="p-4 sm:p-6 lg:p-8 w-full max-w-7xl">
          <DepartmentsManagerClient
            initialByLocale={byLocale}
            canDelete={session.role === 'SUPER_ADMIN' || session.role === 'ADMIN'}
          />
        </div>
      </div>
    </div>
  );
}
