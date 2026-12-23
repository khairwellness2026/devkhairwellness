import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { requireAdmin } from '@/lib/auth/admin';
import { getAdminHomepageSectionsByLocale } from '@/services/contentService';
import HomepageCmsClient from './HomepageCmsClient';

export const dynamic = 'force-dynamic';

export default async function AdminHomepageCmsPage() {
  const session = await requireAdmin();
  const sectionsByLocale = await getAdminHomepageSectionsByLocale();

  return (
    <div className="flex flex-col lg:flex-row w-full min-h-screen bg-gray-50">
      <AdminSidebar userRole={session.role} userEmail={session.email} />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          title="Homepage CMS & Section Controls"
          subtitle="Manage hero banners, structured blocks, multilingual copy, visibility, and section order across EN / HI / AR"
        />

        <div className="p-4 sm:p-6 lg:p-8 w-full max-w-5xl">
          <HomepageCmsClient initialByLocale={sectionsByLocale} />
        </div>
      </div>
    </div>
  );
}
