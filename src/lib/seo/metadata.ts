import type { Metadata } from 'next';
import { AppLocale, LOCALES } from '@/lib/i18n/config';
import { SeoMetadata } from '@/types';

const DEFAULT_OG_IMAGE = '/images/hero/hero-ayurveda-still-life.jpg';

/**
 * Single source of truth for the canonical public site URL (no trailing slash).
 */
export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://khairhealthcare.in').replace(/\/+$/, '');
}

/**
 * Safely serializes JSON-LD for inline `<script type="application/ld+json">` tags,
 * escaping HTML/JS break-out characters to prevent stored XSS.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function buildPageMetadata(params: {
  locale: AppLocale;
  routePath: string; // e.g. '/', '/about', '/departments/ayurveda-treatments'
  seo?: SeoMetadata | null;
  fallbackTitle: string;
  fallbackDescription: string;
  fallbackImage?: string;
}): Metadata {
  const { locale, routePath, seo, fallbackTitle, fallbackDescription, fallbackImage } = params;
  const siteUrl = getSiteUrl();
  const suffix = routePath === '/' ? '' : routePath.startsWith('/') ? routePath : `/${routePath}`;
  const canonicalPath = `/${locale}${suffix}`;
  const canonicalUrl = seo?.canonical_url || `${siteUrl}${canonicalPath}`;

  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = `${siteUrl}/${loc}${suffix}`;
  }
  languages['x-default'] = `${siteUrl}/en${suffix}`;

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
