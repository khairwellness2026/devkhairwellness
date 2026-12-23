import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isValidLocale, AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { buildPageMetadata, getSiteUrl, serializeJsonLd } from '@/lib/seo/metadata';
import { buildBreadcrumbSchema, buildItemListSchema } from '@/lib/seo/schema';
import { getDepartments, getSeoMetadata } from '@/services/contentService';
import DepartmentIcon from '@/components/icons/DepartmentIcon';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const appLocale: AppLocale = isValidLocale(locale) ? locale : 'en';
  const seo = await getSeoMetadata('/departments', appLocale);

  return buildPageMetadata({
    locale: appLocale,
    routePath: '/departments',
    seo,
    fallbackTitle:
      'Clinical Departments — Ayurveda, Physiotherapy, Speech Therapy & Naturopathy | KHAIR Kondotty, Calicut, Kerala',
    fallbackDescription:
      'Explore KHAIR International clinical departments in Kondotty near Calicut Airport, Kerala: Ayurveda & Panchakarma, Physiotherapy & Neuro-Rehab, Naturopathy & Yoga, Speech Therapy, Ano-Rectal Clinic & Occupational Therapy.',
    keywords: [
      'Ayurveda treatments Kondotty Calicut',
      'Physiotherapy department Kondotty Kerala',
      'Speech therapy Kondotty Calicut',
      'Naturopathy and yoga Kerala',
      'Ano rectal clinic Malappuram Kerala',
      'Occupational therapy Kerala',
    ],
  });
}

export default async function DepartmentsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const appLocale = locale as AppLocale;
  const t = getUITranslations(appLocale);

  const departments = await getDepartments(appLocale);
  const siteUrl = getSiteUrl();
  const breadcrumbLd = buildBreadcrumbSchema([
    { name: t.home, url: `${siteUrl}/${appLocale}` },
    { name: t.departments, url: `${siteUrl}/${appLocale}/departments` },
  ]);
  const listLd = buildItemListSchema({
    name: t.ourClinicalDepartments,
    description: t.departmentsIntro,
    url: `${siteUrl}/${appLocale}/departments`,
    items: departments.map((d) => ({
      name: d.name,
      url: `${siteUrl}/${appLocale}/departments/${d.slug}`,
      description: d.short_description,
      image: d.featured_image,
    })),
  });

  return (
    <div className="bg-white py-10 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(listLd) }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-9 sm:mb-16 space-y-2.5 sm:space-y-3">
          <div className="inline-flex items-center gap-2">
            <span className="w-5 sm:w-6 h-[1.5px] bg-khair-gold" />
            <span className="text-[10px] sm:text-xs font-bold tracking-widest uppercase text-khair-botanical">
              {t.clinicalSpecialitiesBadge}
            </span>
            <span className="w-5 sm:w-6 h-[1.5px] bg-khair-gold" />
          </div>

          <h1 className="font-serif text-[30px] sm:text-5xl font-bold tracking-tight text-khair-deepForest leading-[1.15]">
            {t.ourClinicalDepartments}
          </h1>
          <p className="text-[13px] sm:text-base text-gray-600 leading-relaxed font-normal">
            {t.departmentsIntro}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
          {departments.map((dept) => (
            <Link
              key={dept.id}
              href={`/${appLocale}/departments/${dept.slug}`}
              className="group bg-[#FAF7EF]/75 hover:bg-white rounded-2xl border border-khair-softBeige hover:border-khair-gold/60 shadow-[0_2px_10px_-4px_rgba(7,61,44,0.06)] hover:shadow-[0_14px_34px_-14px_rgba(7,61,44,0.14)] flex flex-col overflow-hidden transition-all duration-300 active:scale-[0.99]"
            >
              <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full flex-shrink-0 overflow-hidden bg-khair-softBeige/40">
                {dept.featured_image ? (
                  <img
                    src={dept.featured_image}
                    alt={dept.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-khair-warmIvory to-khair-softBeige/60 p-3 text-center">
                    <span className="text-[11px] font-semibold text-khair-deepForest/70 uppercase tracking-wider">
                      {dept.name}
                    </span>
                  </div>
                )}
              </div>

              <div className="relative flex flex-col flex-1 px-3 sm:px-6 pb-3.5 sm:pb-5 pt-5 sm:pt-7">
                <div className="absolute -top-4 sm:-top-5 left-3 sm:left-6 rtl:left-auto rtl:right-3 sm:rtl:right-6 w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white shadow-sm border border-khair-softBeige group-hover:border-khair-gold/60 flex items-center justify-center text-khair-botanical transition-colors">
                  <DepartmentIcon
                    icon={dept.icon}
                    slug={dept.slug}
                    className="w-4 h-4 sm:w-5 sm:h-5 text-khair-botanical"
                  />
                </div>

                <h2 className="font-serif text-[16px] sm:text-[22px] font-bold text-khair-deepForest group-hover:text-khair-botanical transition-colors leading-[1.2] mb-1.5 sm:mb-2">
                  {dept.name}
                </h2>
                <p className="text-[11.5px] sm:text-[13px] text-khair-charcoal/75 leading-[1.45] sm:leading-relaxed line-clamp-2 flex-1">
                  {dept.short_description}
                </p>

                <div className="mt-3 sm:mt-5 pt-2.5 sm:pt-4 border-t border-khair-softBeige/80 flex items-center justify-between text-[11px] sm:text-xs font-semibold text-khair-deepForest">
                  <span className="group-hover:text-khair-botanical transition-colors truncate pr-1">
                    {t.exploreDepartment}
                  </span>
                  <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-khair-softBeige group-hover:border-khair-deepForest group-hover:bg-khair-deepForest text-khair-goldDark group-hover:text-white flex items-center justify-center flex-shrink-0 transition-colors">
                    <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 rtl:rotate-180" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
