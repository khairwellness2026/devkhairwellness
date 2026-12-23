import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { requireAdmin } from '@/lib/auth/admin';
import {
  getAdminGalleryImagesByLocale,
  getAdminGalleryCategoriesByLocale,
} from '@/services/contentService';
import GalleryManagerClient from './GalleryManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminGalleryPage() {
  const session = await requireAdmin();

  const [imagesByLocale, categoriesByLocale] = await Promise.all([
    getAdminGalleryImagesByLocale(),
    getAdminGalleryCategoriesByLocale(),
  ]);

  return (
    <div className="flex flex-col lg:flex-row w-full min-h-screen bg-gray-50">
      <AdminSidebar userRole={session.role} userEmail={session.email} />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          title="Gallery & Visual Assets"
          subtitle="Manage facilities photography, categories, ordering, and localized captions"
        />

        <div className="p-4 sm:p-6 lg:p-8 w-full max-w-7xl">
          <GalleryManagerClient
            initialByLocale={imagesByLocale}
            initialCategoriesByLocale={categoriesByLocale}
            canDelete={session.role === 'SUPER_ADMIN' || session.role === 'ADMIN'}
          />
        </div>
      </div>
    </div>
  );
}
