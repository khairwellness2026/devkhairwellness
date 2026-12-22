import { notFound } from 'next/navigation';
import { LOCALES, isValidLocale, getLocaleDir, AppLocale } from '@/lib/i18n/config';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import FloatingWhatsApp from '@/components/layout/FloatingWhatsApp';
import LocaleHtmlSync from '@/components/layout/LocaleHtmlSync';
import {
  getDepartments,
  getNavigation,
  getSiteSettings,
  getSocialLinks,
} from '@/services/contentService';

export const revalidate = 60;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const appLocale = locale as AppLocale;
  const dir = getLocaleDir(appLocale);

  const [settings, departments, socialLinks, navigation] = await Promise.all([
    getSiteSettings(),
    getDepartments(appLocale),
    getSocialLinks(),
    getNavigation(appLocale),
  ]);

  return (
    <div lang={appLocale} dir={dir} className="flex flex-col min-h-screen">
      <LocaleHtmlSync locale={appLocale} dir={dir} />
      <Header
        locale={appLocale}
        departments={departments}
        settings={settings}
        navigation={navigation}
      />
      <main className="flex-grow">{children}</main>
      <Footer
        locale={appLocale}
        departments={departments}
        settings={settings}
        socialLinks={socialLinks}
        navigation={navigation}
      />
      <FloatingWhatsApp locale={appLocale} settings={settings} />
    </div>
  );
}
