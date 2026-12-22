import { MetadataRoute } from 'next';
import { LOCALES } from '@/lib/i18n/config';
import { getSiteUrl } from '@/lib/seo/metadata';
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
    '/contact',
    '/privacy-policy',
    '/terms-of-service',
  ];

  const [departments, doctors] = await Promise.all([
    getDepartments('en').catch(() => []),
    getDoctors('en').catch(() => []),
  ]);

  const dynamicPaths = [
    ...departments.map((d) => `/departments/${d.slug}`),
    ...doctors.map((d) => `/doctors/${d.slug}`),
  ];

  const allPaths = [...coreRoutes, ...dynamicPaths];
  const sitemapEntries: MetadataRoute.Sitemap = [];
  const now = new Date();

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
        changeFrequency: route === '' ? 'daily' : 'weekly',
        priority: route === '' ? 1.0 : route.startsWith('/departments/') ? 0.9 : 0.8,
        alternates: { languages },
      });
    }
  }

  return sitemapEntries;
}
