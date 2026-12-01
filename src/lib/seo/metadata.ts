import type { Metadata } from 'next';
import { AppLocale, LOCALES } from '@/lib/i18n/config';
import { SeoMetadata } from '@/types';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
const DEFAULT_OG_IMAGE = '/images/hero/hero-ayurveda-still-life.jpg';

export function buildPageMetadata(params: {
  locale: AppLocale;
  routePath: string; // e.g. '/', '/about', '/departments/ayurveda-treatments'
  seo?: SeoMetadata | null;
  fallbackTitle: string;
  fallbackDescription: string;
  fallbackImage?: string;
}): Metadata {
  const { locale, routePath, seo, fallbackTitle, fallbackDescription, fallbackImage } = params;
  const suffix = routePath === '/' ? '' : routePath.startsWith('/') ? routePath : `/${routePath}`;
  const canonicalPath = `/${locale}${suffix}`;
  const canonicalUrl = seo?.canonical_url || `${SITE_URL}${canonicalPath}`;

  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = `${SITE_URL}/${loc}${suffix}`;
  }
  languages['x-default'] = `${SITE_URL}/en${suffix}`;

  const title = seo?.title || fallbackTitle;
  const description = seo?.description || fallbackDescription;
  const rawImage = seo?.og_image || fallbackImage || DEFAULT_OG_IMAGE;
  const safeImage = rawImage.includes('homepage-mockup') ? DEFAULT_OG_IMAGE : rawImage;

  const robotsStr = seo?.robots || 'index, follow';
  const noIndex = robotsStr.toLowerCase().includes('noindex');
  const noFollow = robotsStr.toLowerCase().includes('nofollow');

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages,
    },
    robots: {
      index: !noIndex,
      follow: !noFollow,
    },
    openGraph: {
      type: 'website',
      locale: locale === 'ar' ? 'ar_AR' : locale === 'hi' ? 'hi_IN' : 'en_US',
      url: canonicalUrl,
      siteName: 'KHAIR International',
      title: seo?.og_title || title,
      description: seo?.og_description || description,
      images: safeImage ? [{ url: safeImage, alt: title }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: seo?.og_title || title,
      description: seo?.og_description || description,
      images: safeImage ? [safeImage] : [],
    },
  };
}
