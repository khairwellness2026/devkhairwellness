import { notFound } from 'next/navigation';
import { LOCALES, isValidLocale, AppLocale } from '@/lib/i18n/config';
import { buildPageMetadata, getSiteUrl, serializeJsonLd } from '@/lib/seo/metadata';
import { getHomepageFaqs } from '@/lib/seo/locations';
import {
  buildClinicSchema,
  buildFaqSchema,
  buildWebSiteSchema,
} from '@/lib/seo/schema';
import {
  getHomepageSections,
  getDepartments,
  getDoctors,
  getGalleryImages,
  getSiteSettings,
  getSeoMetadata,
  getSocialLinks,
} from '@/services/contentService';
import HeroSection from '@/components/homepage/HeroSection';
import InternationalPatientSection from '@/components/homepage/InternationalPatientSection';
import DepartmentsGrid from '@/components/homepage/DepartmentsGrid';
import WhyChooseSection from '@/components/homepage/WhyChooseSection';
import DoctorsSection from '@/components/homepage/DoctorsSection';
import GalleryPreviewSection from '@/components/homepage/GalleryPreviewSection';
import AppointmentCtaSection from '@/components/homepage/AppointmentCtaSection';
import type { Metadata } from 'next';

export const revalidate = 60;

const DEFAULT_SECTION_ORDER = [
  'hero',
  'international_care',
  'departments',
  'why_choose',
  'doctors',
  'gallery_preview',
  'appointment_cta',
] as const;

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
    fallbackTitle:
      'KHAIR International — Best Ayurveda, Physiotherapy & Rehabilitation Hospital in Kondotty, Calicut & Kerala',
    fallbackDescription:
      'Authentic Kottakkal Ayurveda, Panchakarma, Physiotherapy, Neuro-Rehabilitation, Speech Therapy, Naturopathy & Ano-Rectal Care in Kondotty near Calicut International Airport (CCJ), serving Calicut (Kozhikode), Kottakkal, Malappuram & Kerala. Call +91 89215 46584.',
    keywords: [
      'Best Ayurveda hospital Kondotty',
      'Ayurveda hospital near Calicut International Airport',
      'Best Ayurveda hospital Calicut Kozhikode',
      'Physiotherapy and neuro rehabilitation Kerala',
      'Kottakkal Ayurveda Malappuram',
    ],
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

  const [sections, departments, doctors, galleryImages, settings, socialLinks] = await Promise.all([
    getHomepageSections(appLocale),
    getDepartments(appLocale),
    getDoctors(appLocale),
    getGalleryImages(appLocale),
    getSiteSettings(),
    getSocialLinks(),
  ]);

  const siteUrl = getSiteUrl();
  const clinicJsonLd = buildClinicSchema({
    locale: appLocale,
    settings,
    socialLinks,
    imageUrl: sections['hero']?.image_url,
    pageUrl: `${siteUrl}/${appLocale}`,
  });
  const websiteJsonLd = buildWebSiteSchema({ locale: appLocale, settings });
  const faqJsonLd = buildFaqSchema(getHomepageFaqs(appLocale));

  const hasDbSections = Object.keys(sections).length > 0;
  const orderedKeys: string[] = hasDbSections
    ? Object.values(sections)
        .filter((s) => s.is_visible)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
        .map((s) => s.section_key)
    : [...DEFAULT_SECTION_ORDER];

  return (
    <div className="flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(clinicJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }}
      />

      {orderedKeys.map((key) => {
        const sec = sections[key];
        switch (key) {
          case 'hero':
            return <HeroSection key={key} locale={appLocale} section={sec} />;
          case 'international_care':
            return (
              <InternationalPatientSection
                key={key}
                locale={appLocale}
                section={sec}
                settings={settings}
              />
            );
          case 'departments':
            return (
              <DepartmentsGrid
                key={key}
                locale={appLocale}
                departments={departments}
                section={sec}
              />
            );
          case 'why_choose':
            return <WhyChooseSection key={key} locale={appLocale} section={sec} />;
          case 'doctors':
            return (
              <DoctorsSection
                key={key}
                locale={appLocale}
                doctors={doctors}
                section={sec}
              />
            );
          case 'gallery_preview':
            return (
              <GalleryPreviewSection
                key={key}
                locale={appLocale}
                images={galleryImages}
                section={sec}
              />
            );
          case 'appointment_cta':
            return (
              <AppointmentCtaSection
                key={key}
                locale={appLocale}
                section={sec}
                settings={settings}
              />
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
