import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { requireAdmin } from '@/lib/auth/admin';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { getAdminPagesByLocale } from '@/services/contentService';
import PagesCmsClient from './PagesCmsClient';

export const dynamic = 'force-dynamic';

export default async function AdminPagesCmsPage() {
  const session = await requireAdmin();
  const supabase = getServiceRoleClient();

  const [pagesByLocale, pageMetaRes] = await Promise.all([
    getAdminPagesByLocale(),
    supabase
      ? supabase.from('pages').select('slug, is_published')
      : Promise.resolve({ data: null, error: null }),
  ]);

  const initialPublished: Record<string, boolean> = {
    about: true,
    contact: true,
    'privacy-policy': true,
    'terms-of-service': true,
  };

  if (Array.isArray(pageMetaRes?.data)) {
    for (const row of pageMetaRes.data) {
      if (typeof row.slug === 'string') {
        initialPublished[row.slug] = row.is_published !== false;
      }
    }
  }

  return (
    <div className="flex flex-col lg:flex-row w-full min-h-screen bg-gray-50">
      <AdminSidebar userRole={session.role} userEmail={session.email} />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          title="Page Content & Translation CMS"
          subtitle="Edit About Us, Contact, Privacy Policy, and Terms of Service across English, Hindi, and Arabic"
        />

        <div className="p-4 sm:p-6 lg:p-8 w-full max-w-5xl">
          <PagesCmsClient
            initialPages={pagesByLocale}
            initialPublished={initialPublished}
          />
        </div>
      </div>
    </div>
  );
}
