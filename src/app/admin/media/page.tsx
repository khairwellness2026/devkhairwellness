import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { requireAdmin } from '@/lib/auth/admin';
import MediaLibraryClient from './MediaLibraryClient';

export const dynamic = 'force-dynamic';

export default async function AdminMediaPage() {
  const session = await requireAdmin();

  return (
    <div className="flex flex-col lg:flex-row w-full min-h-screen bg-gray-50">
      <AdminSidebar userRole={session.role} userEmail={session.email} />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          title="Cloudinary Media Library"
          subtitle="Manage uploaded branding, department photography, doctor photos, and gallery images"
        />

        <div className="p-4 sm:p-6 lg:p-8 w-full max-w-7xl">
          <MediaLibraryClient canDelete={session.role === 'SUPER_ADMIN' || session.role === 'ADMIN'} />
        </div>
      </div>
    </div>
  );
}
