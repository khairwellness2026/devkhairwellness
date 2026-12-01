import { notFound } from 'next/navigation';
import { isValidLocale, AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { buildPageMetadata } from '@/lib/seo/metadata';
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
    fallbackTitle: 'Facilities & Treatment Gallery | KHAIR International',
    fallbackDescription:
      'Explore the healing environment, therapy rooms and gardens at KHAIR International in Kottakkal, Kerala.',
    fallbackImage: '/images/gallery/building-exterior.jpg',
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

  return (
    <div className="bg-white py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2">
            <span className="w-6 h-[1.5px] bg-khair-gold" />
            <span className="text-xs font-bold tracking-widest uppercase text-khair-botanical">
              {t.visualGlimpseBadge}
            </span>
            <span className="w-6 h-[1.5px] bg-khair-gold" />
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-khair-deepForest">
            {t.centreGalleryHeading}
          </h1>
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed font-normal">
            {t.galleryIntro}
          </p>
        </div>

        <GalleryClient locale={appLocale} categories={categories} images={images} />
      </div>
    </div>
  );
}
