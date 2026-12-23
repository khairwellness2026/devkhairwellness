import { notFound } from 'next/navigation';
import { isValidLocale, AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { buildPageMetadata, getSiteUrl, serializeJsonLd } from '@/lib/seo/metadata';
import { buildBreadcrumbSchema, buildGallerySchema } from '@/lib/seo/schema';
import { getGalleryCategories, getGalleryImages, getSeoMetadata } from '@/services/contentService';
import GalleryClient from './GalleryClient';
import type { Metadata } from 'next';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const appLocale: AppLocale = isValidLocale(locale) ? locale : 'en';
  const seo = await getSeoMetadata('/gallery', appLocale);

  return buildPageMetadata({
    locale: appLocale,
    routePath: '/gallery',
    seo,
    fallbackTitle:
      'Hospital Rooms, Therapy Suites & Gallery | KHAIR International Kondotty, Calicut, Kerala',
    fallbackDescription:
      'Explore high-quality private rooms, Ayurvedic therapy chambers, and rehabilitation facilities at KHAIR International in Kondotty near Calicut International Airport, Kerala.',
    keywords: [
      'KHAIR International gallery',
      'Ayurveda hospital rooms Kondotty Kerala',
      'Rehabilitation facilities Calicut',
    ],
  });
}

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const appLocale = locale as AppLocale;
  const t = getUITranslations(appLocale);

  const [categories, images] = await Promise.all([
    getGalleryCategories(appLocale),
    getGalleryImages(appLocale),
  ]);

  const siteUrl = getSiteUrl();
  const breadcrumbLd = buildBreadcrumbSchema([
    { name: t.home, url: `${siteUrl}/${appLocale}` },
    { name: t.gallery, url: `${siteUrl}/${appLocale}/gallery` },
  ]);
  const galleryLd = buildGallerySchema({
    locale: appLocale,
    title: t.centreGalleryHeading,
    description: t.galleryIntro,
    images,
  });

  return (
    <div className="bg-white py-10 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(galleryLd) }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-2.5 sm:space-y-3">
          <div className="inline-flex items-center gap-2">
            <span className="w-5 sm:w-6 h-[1.5px] bg-khair-gold" />
            <span className="text-[10px] sm:text-xs font-bold tracking-widest uppercase text-khair-botanical">
              {t.visualGlimpseBadge}
            </span>
            <span className="w-5 sm:w-6 h-[1.5px] bg-khair-gold" />
          </div>

          <h1 className="font-serif text-[30px] sm:text-5xl font-bold tracking-tight text-khair-deepForest leading-[1.15]">
            {t.centreGalleryHeading}
          </h1>
          <p className="text-[13px] sm:text-base text-gray-600 leading-relaxed font-normal">
            {t.galleryIntro}
          </p>
        </div>

        <GalleryClient locale={appLocale} categories={categories} images={images} />
      </div>
    </div>
  );
}
