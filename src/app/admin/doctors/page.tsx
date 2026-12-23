import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { requireAdmin } from '@/lib/auth/admin';
import { getAdminDoctorsByLocale, getAdminDepartmentsByLocale } from '@/services/contentService';
import DoctorsManagerClient from './DoctorsManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminDoctorsPage() {
  const session = await requireAdmin();

  const [doctorsByLocale, deptsByLocale] = await Promise.all([
    getAdminDoctorsByLocale(),
    getAdminDepartmentsByLocale(),
  ]);

  return (
    <div className="flex flex-col lg:flex-row w-full min-h-screen bg-gray-50">
      <AdminSidebar userRole={session.role} userEmail={session.email} />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          title="Medical Experts & Doctors"
          subtitle="Manage doctors, qualifications, multilingual biographies, and department associations"
        />

        <div className="p-4 sm:p-6 lg:p-8 w-full max-w-7xl">
          <DoctorsManagerClient
            initialByLocale={doctorsByLocale}
            departments={deptsByLocale.en}
            departmentsByLocale={deptsByLocale}
            canDelete={session.role === 'SUPER_ADMIN' || session.role === 'ADMIN'}
          />
        </div>
      </div>
    </div>
  );
}
