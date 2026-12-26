import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isValidLocale, AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { buildPageMetadata, getSiteUrl, serializeJsonLd } from '@/lib/seo/metadata';
import { buildBreadcrumbSchema, buildPhysicianSchema } from '@/lib/seo/schema';
import { getDoctorBySlug, getDepartments, getSiteSettings } from '@/services/contentService';
import AppointmentForm from '@/components/forms/AppointmentForm';
import { ArrowLeft, User, GraduationCap, Calendar, CheckCircle2 } from 'lucide-react';
import type { Metadata } from 'next';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const appLocale: AppLocale = isValidLocale(locale) ? locale : 'en';
  const doc = await getDoctorBySlug(slug, appLocale);

  if (!doc) return { title: 'Doctor Not Found | KHAIR International' };

  return buildPageMetadata({
    locale: appLocale,
    routePath: `/doctors/${slug}`,
    fallbackTitle: `${doc.name} — ${doc.specialization} | KHAIR International Kondotty, Kerala`,
    fallbackDescription: doc.biography,
    fallbackImage:
      doc.photo_url && !doc.photo_url.endsWith('/khair-emblem.png') ? doc.photo_url : undefined,
    keywords: [
      doc.name,
      doc.specialization,
      'KHAIR International Kondotty',
      'Ayurveda & Rehabilitation Specialist Kerala',
    ],
  });
}

export default async function DoctorProfilePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();
  const appLocale = locale as AppLocale;
  const t = getUITranslations(appLocale);

  const [doc, allDepts, settings] = await Promise.all([
    getDoctorBySlug(slug, appLocale),
    getDepartments(appLocale),
    getSiteSettings(),
  ]);

  if (!doc) notFound();

  const siteUrl = getSiteUrl();
  const breadcrumbLd = buildBreadcrumbSchema([
    { name: t.home, url: `${siteUrl}/${appLocale}` },
    { name: t.doctors, url: `${siteUrl}/${appLocale}/doctors` },
    { name: doc.name, url: `${siteUrl}/${appLocale}/doctors/${doc.slug}` },
  ]);
  const physicianJsonLd = buildPhysicianSchema({ locale: appLocale, doc, settings });

  return (
    <div className="bg-white py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(physicianJsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div>
          <Link
            href={`/${appLocale}/doctors`}
            className="inline-flex items-center gap-2 text-xs font-semibold text-khair-botanical hover:text-khair-deepForest transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
            <span>{t.backToDoctors}</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 p-6 rounded-3xl bg-khair-warmIvory/50 border border-khair-softBeige">
              <div className="w-24 h-24 rounded-2xl bg-white border border-khair-gold/40 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-md">
                {doc.photo_url &&
                doc.photo_url.includes('/') &&
                !doc.photo_url.endsWith('/khair-emblem.png') ? (
                  <img src={doc.photo_url} alt={doc.name} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-12 h-12 text-khair-botanical" />
                )}
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-bold tracking-widest uppercase text-khair-goldDark">
                  {t.clinicalSpecialistBadge}
                </span>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-khair-deepForest">
                  {doc.name}
                </h1>
                <p className="text-sm font-bold text-khair-botanical">{doc.specialization}</p>
                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-gray-600">
                  <span className="flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-khair-goldDark" />
                    {doc.qualifications}
                  </span>
                  {doc.experience_years > 0 && (
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-khair-goldDark" />
                      {doc.experience_years}+ {t.experienceYears}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-bold text-khair-deepForest">
                {t.biographyHeading}
              </h2>
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed font-normal whitespace-pre-line">
                {doc.biography}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-khair-softBeige shadow-sm space-y-3">
              <h3 className="font-serif text-lg font-bold text-khair-deepForest">
                {t.clinicalFocusAreas}
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-gray-700">
                {[
                  t.evidenceBasedProtocols,
                  t.individualizedPlansTitle,
                  t.kottakkalHeritageAyurveda,
                  t.certifiedSpecialists,
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-khair-botanical flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-28">
              <AppointmentForm
                locale={appLocale}
                departments={allDepts}
                defaultDepartmentId={doc.department_id}
                doctorName={doc.name}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
