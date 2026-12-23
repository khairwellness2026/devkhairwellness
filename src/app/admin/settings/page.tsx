import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { requireAdmin } from '@/lib/auth/admin';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { SiteSettings, SocialLink } from '@/types';
import SettingsClient, { AdminNavItem } from './SettingsClient';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const session = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  const supabase = getServiceRoleClient();

  let settings: SiteSettings | null = null;
  let socialLinks: SocialLink[] = [];
  let navItems: AdminNavItem[] = [];

  if (supabase) {
    const [settingsRes, socialRes, navRes] = await Promise.all([
      supabase.from('site_settings').select('*').limit(1).maybeSingle(),
      supabase
        .from('social_links')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
      supabase
        .from('navigation_items')
        .select(
          `
          id,
          path,
          sort_order,
          is_published,
          navigation_translations ( locale, label )
        `
        )
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
    ]);

    if (settingsRes.data) {
      settings = settingsRes.data as SiteSettings;
    }

    if (Array.isArray(socialRes.data)) {
      socialLinks = socialRes.data as SocialLink[];
    }

    if (Array.isArray(navRes.data)) {
      navItems = navRes.data.map((row: any) => {
        const translations = Array.isArray(row.navigation_translations)
          ? row.navigation_translations
          : [];
        const getLabel = (loc: string) =>
          translations.find((t: any) => t.locale === loc)?.label || '';
        return {
          id: row.id,
          path: row.path,
          sort_order: row.sort_order ?? 0,
          is_published: row.is_published !== false,
          labels: {
            en: getLabel('en'),
            hi: getLabel('hi'),
            ar: getLabel('ar'),
          },
        };
      });
    }
  }

  return (
    <div className="flex flex-col lg:flex-row w-full min-h-screen bg-gray-50">
      <AdminSidebar userRole={session.role} userEmail={session.email} />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          title="Global Website Settings"
          subtitle="Manage contact info, brand assets, social media links, and multilingual navigation menus"
        />

        <div className="p-4 sm:p-6 lg:p-8 w-full max-w-5xl">
          <SettingsClient
            initialSettings={settings}
            initialSocialLinks={socialLinks}
            initialNavItems={navItems}
          />
        </div>
      </div>
    </div>
  );
}
