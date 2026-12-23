import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { requireAdmin } from '@/lib/auth/admin';
import { getAdminSeoMetadataList } from '@/services/contentService';
import SeoManagerClient from './SeoManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminSeoPage() {
  const session = await requireAdmin();
  const records = await getAdminSeoMetadataList();

  return (
    <div className="flex flex-col lg:flex-row w-full min-h-screen bg-gray-50">
      <AdminSidebar userRole={session.role} userEmail={session.email} />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          title="SEO & Metadata Management"
          subtitle="Edit localized page titles, meta descriptions, Open Graph tags, canonical URLs, and robots directives"
        />

        <div className="p-4 sm:p-6 lg:p-8 w-full max-w-5xl">
          <SeoManagerClient initialRecords={records} userRole={session.role} />
        </div>
      </div>
    </div>
  );
}
