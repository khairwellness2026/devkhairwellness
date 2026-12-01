import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { requireAdmin } from '@/lib/auth/admin';
import { getContactSubmissions } from '@/services/enquiryService';
import EnquiriesTableClient from './EnquiriesTableClient';

export const dynamic = 'force-dynamic';

export default async function AdminEnquiriesPage() {
  const session = await requireAdmin();
  const submissions = await getContactSubmissions();

  return (
    <div className="flex flex-col md:flex-row w-full min-h-screen bg-gray-50">
      <AdminSidebar userRole={session.role} userEmail={session.email} />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          title="General Contact Enquiries"
          subtitle="Manage queries, patient messages, and general communications"
        />

        <div className="p-6 sm:p-8 max-w-7xl">
          <EnquiriesTableClient
            initialSubmissions={submissions}
            canDelete={session.role === 'SUPER_ADMIN' || session.role === 'ADMIN'}
          />
        </div>
      </div>
    </div>
  );
}
