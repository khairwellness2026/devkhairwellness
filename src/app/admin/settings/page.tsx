import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { requireAdmin } from '@/lib/auth/admin';
import { getSiteSettings } from '@/services/contentService';
import SettingsClient from './SettingsClient';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const session = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  const settings = await getSiteSettings();

  return (
    <div className="flex flex-col md:flex-row w-full min-h-screen bg-gray-50">
      <AdminSidebar userRole={session.role} userEmail={session.email} />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          title="Global Website Settings"
          subtitle="Configure contact phone numbers, WhatsApp, addresses, brand assets, and locale defaults"
        />

        <div className="p-6 sm:p-8 max-w-4xl">
          <SettingsClient initialSettings={settings} />
        </div>
      </div>
    </div>
  );
}
