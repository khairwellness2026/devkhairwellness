import { MetadataRoute } from 'next';
import { LOCALES } from '@/lib/i18n/config';
import { getSiteUrl } from '@/lib/seo/metadata';
import { LOCATION_SLUGS } from '@/lib/seo/locations';
import { getDepartments, getDoctors } from '@/services/contentService';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();

  const coreRoutes = [
    '',
    '/about',
    '/departments',
    '/doctors',
    '/gallery',
    '/locations',
    '/contact',
    '/privacy-policy',
    '/terms-of-service',
  ];

  const locationRoutes = LOCATION_SLUGS.map((slug) => `/locations/${slug}`);

  const [departments, doctors] = await Promise.all([
    getDepartments('en').catch(() => []),
    getDoctors('en').catch(() => []),
  ]);

  const dynamicPaths = [
    ...departments.map((d) => `/departments/${d.slug}`),
    ...doctors.map((d) => `/doctors/${d.slug}`),
  ];

  const allPaths = [...coreRoutes, ...locationRoutes, ...dynamicPaths];
  const sitemapEntries: MetadataRoute.Sitemap = [];
  const now = new Date();

  const getPriority = (route: string): number => {
    if (route === '') return 1.0;
    if (route.startsWith('/locations/') || route.startsWith('/departments/')) return 0.9;
    if (
      route === '/locations' ||
      route === '/departments' ||
      route === '/about' ||
      route === '/doctors' ||
      route === '/contact'
    ) {
      return 0.85;
    }
    if (route === '/privacy-policy' || route === '/terms-of-service') return 0.4;
    return 0.8;
  };

  for (const route of allPaths) {
    const languages: Record<string, string> = {};
    for (const loc of LOCALES) {
      languages[loc] = `${baseUrl}/${loc}${route}`;
    }
    languages['x-default'] = `${baseUrl}/en${route}`;

    for (const locale of LOCALES) {
      sitemapEntries.push({
        url: `${baseUrl}/${locale}${route}`,
        lastModified: now,
        changeFrequency:
          route === ''
            ? 'daily'
            : route === '/privacy-policy' || route === '/terms-of-service'
              ? 'monthly'
              : 'weekly',
        priority: getPriority(route),
        alternates: { languages },
      });
    }
  }

  return sitemapEntries;
}
