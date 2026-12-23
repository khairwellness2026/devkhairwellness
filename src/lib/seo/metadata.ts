import type { Metadata } from 'next';
import { AppLocale, LOCALES } from '@/lib/i18n/config';
import { SeoMetadata } from '@/types';

export const DEFAULT_OG_IMAGE =
  'https://res.cloudinary.com/zj2pjcco/image/upload/v1794570023/khair/homepage/rfvdukq5uok4cqkm6c9l.png';

export const CORE_LOCAL_SEO_KEYWORDS: Record<AppLocale, string[]> = {
  en: [
    'KHAIR International',
    'Ayurveda hospital Kondotty',
    'Ayurveda hospital near Calicut International Airport',
    'Best Ayurveda hospital Calicut',
    'Ayurveda rehabilitation Kozhikode',
    'Physiotherapy centre Kondotty',
    'Neuro rehabilitation hospital Kerala',
    'Kottakkal Ayurveda Malappuram',
    'Panchakarma treatment Kerala',
    'Speech therapy Kondotty',
    'Naturopathy and Yoga Kerala',
    'Ano rectal clinic Kerala',
    'Occupational therapy Malappuram',
    'Residential Ayurveda treatment Kerala',
  ],
  hi: [
    'खैर इंटरनेशनल',
    'आयुर्वेद अस्पताल कोंडोट्टी केरल',
    'कालीकट एयरपोर्ट के पास आयुर्वेद अस्पताल',
    'कालीकट कोझिकोड फिजियोथेरेपी और पुनर्वास',
    'कोट्टाक्कल आयुर्वेद मलप्पुरम केरल',
    'पंचकर्म उपचार केरल',
    'न्यूरो रिहैबिलिटेशन केरल',
    'स्पीच थेरेपी कोंडोट्टी',
    'नेचुरोपैथी और योग केरल',
  ],
  ar: [
    'مركز خير الدولي كيرالا',
    'مستشفى أيورفيدا كوندوتي كيرالا',
    'مستشفى أيورفيدا بالقرب من مطار كاليكوت الدولي',
    'العلاج الطبيعي وإعادة التأهيل كاليكوت كيرالا',
    'أيورفيدا كوتاكال مالابورام',
    'علاج البانشاكارما في كيرالا الهند',
    'التأهيل العصبي والجلطات الدماغية كيرالا',
    'علاج النطق والتخاطب كيرالا',
    'السياحة العلاجية في كيرالا للعرب',
  ],
};

const OG_LOCALE_MAP: Record<AppLocale, string> = {
  en: 'en_US',
  hi: 'hi_IN',
  ar: 'ar_AR',
};

const PRODUCTION_SITE_URL = 'https://www.khairhealthcare.in';

function isLocalhostUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname === '0.0.0.0' ||
      parsed.hostname.endsWith('.local')
    );
  } catch {
    return true;
  }
}

/**
 * Single source of truth for the canonical public site URL (no trailing slash).
 * Never lets localhost/127.0.0.1 URLs leak into production sitemaps, robots.txt,
 * canonical links, or JSON-LD — even if a local .env value is present in hosting env vars.
 * Also normalizes apex khairhealthcare.in to canonical https://www.khairhealthcare.in
 * to match the live 308 redirect and Google Search Console property.
 */
export function getSiteUrl(): string {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');

  if (configured && !isLocalhostUrl(configured)) {
    if (
      configured === 'https://khairhealthcare.in' ||
      configured === 'http://khairhealthcare.in' ||
      configured === 'http://www.khairhealthcare.in'
    ) {
      return PRODUCTION_SITE_URL;
    }
    return configured;
  }

  return PRODUCTION_SITE_URL;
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
  routePath: string; // e.g. '/', '/about', '/departments/ayurveda-treatments', '/locations/kondotty'
  seo?: SeoMetadata | null;
  fallbackTitle: string;
  fallbackDescription: string;
  fallbackImage?: string;
  keywords?: string[];
}): Metadata {
  const {
    locale,
    routePath,
    seo,
    fallbackTitle,
    fallbackDescription,
    fallbackImage,
    keywords = [],
  } = params;
  const siteUrl = getSiteUrl();
  const suffix = routePath === '/' ? '' : routePath.startsWith('/') ? routePath : `/${routePath}`;
  const canonicalPath = `/${locale}${suffix}`;
  const rawCanonical = (seo?.canonical_url || '').trim();
  const normalizedCustomCanonical =
    rawCanonical && !isLocalhostUrl(rawCanonical)
      ? rawCanonical.replace(/^https?:\/\/khairhealthcare\.in(?=\/|$)/i, PRODUCTION_SITE_URL)
      : '';
  const canonicalUrl = normalizedCustomCanonical || `${siteUrl}${canonicalPath}`;

  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = `${siteUrl}/${loc}${suffix}`;
  }
  languages['x-default'] = `${siteUrl}/en${suffix}`;

  const title = seo?.title || fallbackTitle;
  const description = seo?.description || fallbackDescription;
  const rawImage = seo?.og_image || fallbackImage || DEFAULT_OG_IMAGE;
  const safeImage =
    !rawImage || rawImage.includes('homepage-mockup') ? DEFAULT_OG_IMAGE : rawImage;

  const robotsStr = seo?.robots || 'index, follow';
  const noIndex = robotsStr.toLowerCase().includes('noindex');
  const noFollow = robotsStr.toLowerCase().includes('nofollow');

  const mergedKeywords = Array.from(
    new Set([...keywords, ...CORE_LOCAL_SEO_KEYWORDS[locale]])
  );

  const alternateLocale = LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE_MAP[l]);

  return {
    title,
    description,
    keywords: mergedKeywords,
    alternates: {
      canonical: canonicalUrl,
      languages,
    },
    robots: {
      index: !noIndex,
      follow: !noFollow,
      googleBot: {
        index: !noIndex,
        follow: !noFollow,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: OG_LOCALE_MAP[locale],
      alternateLocale,
      url: canonicalUrl,
      siteName: 'KHAIR International',
      title: seo?.og_title || title,
      description: seo?.og_description || description,
      images: safeImage
        ? [
            {
              url: safeImage,
              width: 1200,
              height: 630,
              alt: title,
            },
          ]
        : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: seo?.og_title || title,
      description: seo?.og_description || description,
      images: safeImage ? [safeImage] : [],
    },
  };
}
