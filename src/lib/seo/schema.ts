import { AppLocale } from '@/lib/i18n/config';
import { DEFAULT_OG_IMAGE, getSiteUrl } from '@/lib/seo/metadata';
import { sanitizeHttpUrl } from '@/lib/security/rateLimit';
import { Department, Doctor, SiteSettings, SocialLink } from '@/types';

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function toAbsoluteMediaUrl(
  url: string | undefined | null,
  siteUrl: string,
  fallbackUrl: string = DEFAULT_OG_IMAGE
): string {
  const trimmed = (url || '').trim();
  if (!trimmed) {
    return fallbackUrl.startsWith('http') ? fallbackUrl : `${siteUrl}${fallbackUrl}`;
  }
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return trimmed;
  if (trimmed.startsWith('/')) return `${siteUrl}${trimmed}`;
  return fallbackUrl.startsWith('http') ? fallbackUrl : `${siteUrl}${fallbackUrl}`;
}

export function buildClinicSchema(params: {
  locale: AppLocale;
  settings?: SiteSettings | null;
  socialLinks?: SocialLink[];
  imageUrl?: string | null;
  pageUrl?: string;
  descriptionOverride?: string;
}) {
  const { locale, settings, socialLinks = [], imageUrl, pageUrl, descriptionOverride } = params;
  const siteUrl = getSiteUrl();
  const phone = settings?.phone_primary || '+91 89215 46584';
  const email = settings?.email || 'info@khairhealthcare.in';
  const siteName = settings?.site_name || 'KHAIR International';
  const sameAs = socialLinks
    .filter((s) => s.is_active !== false)
    .map((s) => sanitizeHttpUrl(s.url, ''))
    .filter(Boolean);
  const safeMapUrl = sanitizeHttpUrl(
    settings?.google_maps_url,
    'https://maps.google.com/?q=Kondotty+Malappuram+Kerala'
  );

  return {
    '@context': 'https://schema.org',
    '@type': ['MedicalClinic', 'Hospital'],
    '@id': `${siteUrl}/#clinic`,
    name: siteName,
    alternateName: [
      'KHAIR Healthcare Kondotty',
      'KHAIR Ayurveda & Rehabilitation Hospital Kerala',
      'KHAIR Wellness Centre near Calicut International Airport',
    ],
    description:
      descriptionOverride ||
      settings?.sub_tagline ||
      'Premier Ayurveda, Physiotherapy, Neuro-Rehabilitation, Speech Therapy, Naturopathy & Ano-Rectal Care Hospital in Kondotty near Calicut International Airport, serving Calicut (Kozhikode), Kottakkal, Malappuram & Kerala.',
    url: pageUrl || `${siteUrl}/${locale}`,
    logo: toAbsoluteMediaUrl(
      settings?.logo_url || settings?.emblem_url,
      siteUrl,
      '/images/branding/khair-emblem.png'
    ),
    image: toAbsoluteMediaUrl(imageUrl, siteUrl, DEFAULT_OG_IMAGE),
    telephone: phone,
    email,
    priceRange: '$$',
    currenciesAccepted: 'INR, USD, AED, SAR',
    availableLanguage: ['English', 'Hindi', 'Arabic', 'Malayalam'],
    medicalSpecialty: [
      'Ayurveda',
      'Physiotherapy',
      'PhysicalMedicineAndRehabilitation',
      'NeurologicRehabilitation',
      'SpeechPathology',
      'Naturopathy',
      'Proctology',
      'OccupationalTherapy',
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress:
        settings?.address_line || 'Kondotty, Near Calicut International Airport, Malappuram',
      addressLocality: 'Kondotty',
      addressRegion: 'Kerala',
      postalCode: '673638',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 11.1458,
      longitude: 75.9643,
    },
    hasMap: safeMapUrl,
    areaServed: [
      { '@type': 'City', name: 'Kondotty' },
      { '@type': 'City', name: 'Calicut' },
      { '@type': 'City', name: 'Kozhikode' },
      { '@type': 'City', name: 'Kottakkal' },
      { '@type': 'AdministrativeArea', name: 'Malappuram' },
      { '@type': 'State', name: 'Kerala' },
      { '@type': 'Country', name: 'India' },
      { '@type': 'Country', name: 'United Arab Emirates' },
      { '@type': 'Country', name: 'Saudi Arabia' },
      { '@type': 'Country', name: 'Oman' },
      { '@type': 'Country', name: 'Qatar' },
      { '@type': 'Country', name: 'Kuwait' },
      { '@type': 'Country', name: 'Bahrain' },
    ],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '08:00',
        closes: '19:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Sunday'],
        opens: '00:00',
        closes: '23:59',
      },
    ],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: phone,
        email,
        contactType: 'customer service',
        areaServed: ['IN', 'AE', 'SA', 'OM', 'QA', 'KW', 'BH'],
        availableLanguage: ['English', 'Hindi', 'Arabic', 'Malayalam'],
      },
      {
        '@type': 'ContactPoint',
        telephone: phone,
        contactType: 'reservations',
        areaServed: ['IN', 'AE', 'SA', 'OM', 'QA', 'KW', 'BH'],
        availableLanguage: ['English', 'Hindi', 'Arabic', 'Malayalam'],
      },
    ],
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildWebSiteSchema(params: {
  locale: AppLocale;
  settings?: SiteSettings | null;
}) {
  const { locale, settings } = params;
  const siteUrl = getSiteUrl();
  const siteName = settings?.site_name || 'KHAIR International';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    url: siteUrl,
    name: siteName,
    inLanguage: locale === 'ar' ? 'ar' : locale === 'hi' ? 'hi-IN' : 'en-IN',
    publisher: {
      '@id': `${siteUrl}/#clinic`,
    },
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildFaqSchema(faqs: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildDepartmentSchema(params: {
  locale: AppLocale;
  dept: Department;
  settings?: SiteSettings | null;
}) {
  const { locale, dept, settings } = params;
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/${locale}/departments/${dept.slug}`;
  const image = toAbsoluteMediaUrl(
    dept.hero_banner_url || dept.featured_image,
    siteUrl,
    DEFAULT_OG_IMAGE
  );

  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    name: dept.name,
    description: dept.meta_description || dept.short_description,
    url,
    inLanguage: locale,
    primaryImageOfPage: image,
    about: {
      '@type': 'MedicalTherapy',
      name: dept.name,
      description: dept.full_description || dept.short_description,
      relevantSpecialty: {
        '@type': 'MedicalSpecialty',
        name: dept.name,
      },
      provider: {
        '@type': 'MedicalClinic',
        '@id': `${siteUrl}/#clinic`,
        name: settings?.site_name || 'KHAIR International',
        telephone: settings?.phone_primary || '+91 89215 46584',
        address: {
          '@type': 'PostalAddress',
          streetAddress:
            settings?.address_line || 'Kondotty, Near Calicut International Airport, Malappuram',
          addressLocality: 'Kondotty',
          addressRegion: 'Kerala',
          postalCode: '673638',
          addressCountry: 'IN',
        },
      },
    },
  };
}

export function buildItemListSchema(params: {
  name: string;
  description: string;
  url: string;
  items: Array<{ name: string; url: string; description?: string; image?: string }>;
}) {
  const { name, description, url, items } = params;
  const siteUrl = getSiteUrl();

  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: item.url,
        name: item.name,
        ...(item.description ? { description: item.description } : {}),
        ...(item.image ? { image: toAbsoluteMediaUrl(item.image, siteUrl) } : {}),
      })),
    },
  };
}

export function buildPhysicianSchema(params: {
  locale: AppLocale;
  doc: Doctor;
  settings?: SiteSettings | null;
}) {
  const { locale, doc, settings } = params;
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/${locale}/doctors/${doc.slug}`;
  const validPhoto =
    doc.photo_url && !doc.photo_url.endsWith('/khair-emblem.png')
      ? toAbsoluteMediaUrl(doc.photo_url, siteUrl)
      : undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'Physician',
    name: doc.name,
    url,
    ...(validPhoto ? { image: validPhoto } : {}),
    medicalSpecialty: doc.specialization,
    description: doc.biography,
    jobTitle: doc.specialization,
    knowsAbout: [doc.specialization, doc.qualifications, 'Ayurveda', 'Medical Rehabilitation'].filter(
      Boolean
    ),
    worksFor: {
      '@type': 'MedicalClinic',
      '@id': `${siteUrl}/#clinic`,
      name: settings?.site_name || 'KHAIR International',
      telephone: settings?.phone_primary || '+91 89215 46584',
      address: {
        '@type': 'PostalAddress',
        streetAddress:
          settings?.address_line || 'Kondotty, Near Calicut International Airport, Malappuram',
        addressLocality: 'Kondotty',
        addressRegion: 'Kerala',
        postalCode: '673638',
        addressCountry: 'IN',
      },
    },
  };
}

export function buildAboutPageSchema(params: {
  locale: AppLocale;
  title: string;
  description: string;
  image?: string | null;
}) {
  const { locale, title, description, image } = params;
  const siteUrl = getSiteUrl();

  return {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: title,
    description,
    url: `${siteUrl}/${locale}/about`,
    inLanguage: locale,
    primaryImageOfPage: toAbsoluteMediaUrl(image, siteUrl),
    mainEntity: {
      '@id': `${siteUrl}/#clinic`,
    },
  };
}

export function buildContactPageSchema(params: {
  locale: AppLocale;
  title: string;
  description: string;
  settings?: SiteSettings | null;
}) {
  const { locale, title, description, settings } = params;
  const siteUrl = getSiteUrl();

  return {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: title,
    description,
    url: `${siteUrl}/${locale}/contact`,
    inLanguage: locale,
    mainEntity: buildClinicSchema({
      locale,
      settings,
      pageUrl: `${siteUrl}/${locale}/contact`,
    }),
  };
}

export function buildGallerySchema(params: {
  locale: AppLocale;
  title: string;
  description: string;
  images: Array<{ image_url: string; title?: string; alt_text?: string }>;
}) {
  const { locale, title, description, images } = params;
  const siteUrl = getSiteUrl();

  return {
    '@context': 'https://schema.org',
    '@type': 'ImageGallery',
    name: title,
    description,
    url: `${siteUrl}/${locale}/gallery`,
    inLanguage: locale,
    associatedMedia: images.slice(0, 20).map((img) => ({
      '@type': 'ImageObject',
      contentUrl: toAbsoluteMediaUrl(img.image_url, siteUrl),
      name: img.title || img.alt_text || 'KHAIR International Kondotty Kerala',
      description: img.alt_text || img.title || 'KHAIR International Healthcare Facilities',
    })),
  };
}
