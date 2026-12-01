import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { requireAdmin } from '@/lib/auth/admin';
import { getAdminPagesByLocale } from '@/services/contentService';
import PagesCmsClient from './PagesCmsClient';

export const dynamic = 'force-dynamic';

export default async function AdminPagesCmsPage() {
  const session = await requireAdmin();
  const pagesByLocale = await getAdminPagesByLocale();

  return (
    <div className="flex flex-col md:flex-row w-full min-h-screen bg-gray-50">
      <AdminSidebar userRole={session.role} userEmail={session.email} />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          title="Page Content & Translation CMS"
          subtitle="Edit About Us, Contact, Privacy Policy, and Terms of Service across English, Hindi, and Arabic"
        />

        <div className="p-6 sm:p-8 max-w-5xl">
          <PagesCmsClient initialPages={pagesByLocale} />
        </div>
      </div>
    </div>
  );
}
