import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { requireAdmin } from '@/lib/auth/admin';
import { getAppointments } from '@/services/appointmentService';
import { getAdminDepartmentsByLocale } from '@/services/contentService';
import AppointmentsTableClient from './AppointmentsTableClient';

export const dynamic = 'force-dynamic';

export default async function AdminAppointmentsPage() {
  const session = await requireAdmin();

  const [appointments, deptsByLoc] = await Promise.all([
    getAppointments(),
    getAdminDepartmentsByLocale(),
  ]);

  return (
    <div className="flex flex-col lg:flex-row w-full min-h-screen bg-gray-50">
      <AdminSidebar userRole={session.role} userEmail={session.email} />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          title="Patient Appointment Enquiries"
          subtitle="Review, update status, record internal notes, and manage incoming patient consultation requests"
        />

        <div className="p-4 sm:p-6 lg:p-8 w-full max-w-7xl">
          <AppointmentsTableClient
            initialAppointments={appointments}
            departments={deptsByLoc.en}
            canDelete={session.role === 'SUPER_ADMIN' || session.role === 'ADMIN'}
          />
        </div>
      </div>
    </div>
  );
}
