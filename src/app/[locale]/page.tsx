import { notFound } from 'next/navigation';
import { LOCALES, isValidLocale, AppLocale } from '@/lib/i18n/config';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  getHomepageSections,
  getDepartments,
  getDoctors,
  getGalleryImages,
  getSiteSettings,
  getSeoMetadata,
} from '@/services/contentService';
import HeroSection from '@/components/homepage/HeroSection';
import DepartmentsGrid from '@/components/homepage/DepartmentsGrid';
import WhyChooseSection from '@/components/homepage/WhyChooseSection';
import DoctorsSection from '@/components/homepage/DoctorsSection';
import GalleryPreviewSection from '@/components/homepage/GalleryPreviewSection';
import AppointmentCtaSection from '@/components/homepage/AppointmentCtaSection';
import type { Metadata } from 'next';

export const revalidate = 60;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const appLocale: AppLocale = isValidLocale(locale) ? locale : 'en';
  const seo = await getSeoMetadata('/', appLocale);

  return buildPageMetadata({
    locale: appLocale,
    routePath: '/',
    seo,
    fallbackTitle: 'KHAIR International — Ayurveda, Physiotherapy & Holistic Wellbeing',
    fallbackDescription:
      'A modern centre for Ayurveda, Physiotherapy and Holistic Rehabilitation in Kottakkal, Kerala.',
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const appLocale = locale as AppLocale;

  const [sections, departments, doctors, galleryImages, settings] = await Promise.all([
    getHomepageSections(appLocale),
    getDepartments(appLocale),
    getDoctors(appLocale),
    getGalleryImages(appLocale),
    getSiteSettings(),
  ]);

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MedicalOrganization',
    name: settings?.site_name || 'KHAIR International',
    description:
      settings?.sub_tagline || 'Kottakkal Heritage Ayurveda and Integrated Rehabilitation',
    url: `${siteUrl}/${appLocale}`,
    telephone: settings?.phone_primary || '+91 94473 60870',
    email: settings?.email || 'info@khair.in',
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings?.address_line || 'Kondotty / Kottakkal, Malappuram',
      addressRegion: 'Kerala',
      addressCountry: 'IN',
    },
  };

  return (
    <div className="flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <HeroSection locale={appLocale} section={sections['hero']} />

      <DepartmentsGrid
        locale={appLocale}
        departments={departments}
        section={sections['departments']}
      />

      <WhyChooseSection locale={appLocale} section={sections['why_choose']} />

      <DoctorsSection locale={appLocale} doctors={doctors} section={sections['doctors']} />

      <GalleryPreviewSection
        locale={appLocale}
        images={galleryImages}
        section={sections['gallery_preview']}
      />

      <AppointmentCtaSection
        locale={appLocale}
        section={sections['appointment_cta']}
        settings={settings}
      />
    </div>
  );
}
