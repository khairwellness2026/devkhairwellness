import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LOCALES, isValidLocale, AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { buildPageMetadata, getSiteUrl, serializeJsonLd } from '@/lib/seo/metadata';
import {
  LOCATION_SLUGS,
  LOCATION_PAGES,
  getLocationsHubCopy,
} from '@/lib/seo/locations';
import {
  buildBreadcrumbSchema,
  buildClinicSchema,
  buildItemListSchema,
} from '@/lib/seo/schema';
import {
  getDepartments,
  getSeoMetadata,
  getSiteSettings,
  getSocialLinks,
} from '@/services/contentService';
import DepartmentIcon from '@/components/icons/DepartmentIcon';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';
import { ArrowRight, MapPin, Plane, Phone, ChevronRight } from 'lucide-react';
import type { Metadata } from 'next';

export const revalidate = 60;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const appLocale: AppLocale = isValidLocale(locale) ? locale : 'en';
  const hub = getLocationsHubCopy(appLocale);
  const seo = await getSeoMetadata('/locations', appLocale);

  return buildPageMetadata({
    locale: appLocale,
    routePath: '/locations',
    seo,
    fallbackTitle: hub.metaTitle,
    fallbackDescription: hub.metaDescription,
    keywords: [
      'Kondotty Ayurveda hospital',
      'Calicut Ayurveda rehabilitation',
      'Kottakkal Ayurveda Kerala',
      'Hospital near Calicut International Airport',
    ],
  });
}

export default async function LocationsHubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const appLocale = locale as AppLocale;
  const t = getUITranslations(appLocale);
  const hub = getLocationsHubCopy(appLocale);

  const [settings, socialLinks, departments] = await Promise.all([
    getSiteSettings(),
    getSocialLinks(),
    getDepartments(appLocale),
  ]);

  const siteUrl = getSiteUrl();
  const phonePrimary = settings?.phone_primary || '+91 89215 46584';
  const cleanPhone = phonePrimary.replace(/\s+/g, '');
  const cleanWhatsApp = (settings?.whatsapp_number || phonePrimary).replace(/[^0-9]/g, '');

  const breadcrumbLd = buildBreadcrumbSchema([
    { name: t.home, url: `${siteUrl}/${appLocale}` },
    { name: hub.locationsNavLabel, url: `${siteUrl}/${appLocale}/locations` },
  ]);

  const listLd = buildItemListSchema({
    name: hub.h1,
    description: hub.metaDescription,
    url: `${siteUrl}/${appLocale}/locations`,
    items: LOCATION_SLUGS.map((slug) => {
      const loc = LOCATION_PAGES[slug];
      const copy = loc.locales[appLocale];
      return {
        name: copy.h1,
        url: `${siteUrl}/${appLocale}/locations/${slug}`,
        description: copy.metaDescription,
        image: loc.heroImage,
      };
    }),
  });

  const clinicLd = buildClinicSchema({
    locale: appLocale,
    settings,
    socialLinks,
    pageUrl: `${siteUrl}/${appLocale}/locations`,
  });

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(listLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(clinicLd) }}
      />

      {/* Editorial Header */}
      <section className="py-16 sm:py-20 bg-[#FAF7EF] border-b border-khair-softBeige">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-khair-charcoal/65 mb-8"
          >
            <Link href={`/${appLocale}`} className="hover:text-khair-deepForest transition-colors">
              {t.home}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-khair-goldDark/60 rtl:rotate-180" />
            <span className="font-semibold text-khair-deepForest">{hub.locationsNavLabel}</span>
          </nav>

          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-6 h-[1.5px] bg-khair-gold" />
              <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-khair-botanical">
                {hub.badge}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-khair-deepForest leading-[1.12]">
              {hub.h1}
            </h1>

            <p className="text-sm sm:text-base text-khair-charcoal/80 leading-relaxed max-w-2xl">
              {hub.intro}
            </p>
          </div>
        </div>
      </section>

      {/* Location Destination Cards */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {LOCATION_SLUGS.map((slug) => {
            const loc = LOCATION_PAGES[slug];
            const copy = loc.locales[appLocale];

            return (
              <Link
                key={slug}
                href={`/${appLocale}/locations/${slug}`}
                className="group rounded-3xl overflow-hidden bg-[#FAF7EF] border border-khair-softBeige hover:border-khair-gold/70 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/9] overflow-hidden bg-khair-softBeige/40">
                    <img
                      src={loc.heroImage}
                      alt={copy.h1}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  <div className="p-6 sm:p-8 space-y-3">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] uppercase text-khair-botanical">
                      <MapPin className="w-3.5 h-3.5 text-khair-goldDark" />
                      <span>{copy.badge}</span>
                    </div>

                    <h2 className="font-serif text-2xl sm:text-[26px] font-bold text-khair-deepForest group-hover:text-khair-botanical transition-colors leading-snug">
                      {copy.shortName}
                    </h2>

                    <p className="text-xs sm:text-sm text-khair-charcoal/75 leading-relaxed">
                      {copy.intro}
                    </p>

                    <div className="pt-2 grid grid-cols-3 gap-2">
                      {copy.distances.map((metric, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-xl bg-white border border-khair-softBeige/90"
                        >
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-khair-charcoal/55 truncate">
                            {metric.label}
                          </p>
                          <p className="font-serif text-sm font-bold text-khair-deepForest mt-0.5 truncate">
                            {metric.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-6 sm:px-8 pb-6 pt-3 border-t border-khair-softBeige/80 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-khair-deepForest group-hover:text-khair-botanical transition-colors">
                    <span>{hub.exploreLocation}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-khair-goldDark group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 rtl:rotate-180 transition-transform" />
                  </span>
                  <span className="text-[11px] text-khair-charcoal/55">KHAIR Kerala</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Airport Proximity & Direct Concierge Strip */}
      <section className="py-14 sm:py-16 bg-khair-deepForest text-white border-y border-khair-gold/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-khair-goldLight uppercase tracking-widest">
              <Plane className="w-4 h-4" />
              <span>Calicut International Airport (CCJ)</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              {hub.airportBannerTitle}
            </h2>
            <p className="text-sm text-khair-warmIvory/80 leading-relaxed">
              {hub.airportBannerDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
            <a
              href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(t.waRoomsPrefillMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-khair-warmIvory hover:bg-white text-khair-deepForest text-xs sm:text-sm font-semibold transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
              <span>{t.chatOnWhatsApp}</span>
            </a>
            <a
              href={`tel:${cleanPhone}`}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <Phone className="w-4 h-4 text-khair-goldLight" />
              <span dir="ltr">{phonePrimary}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Live Clinical Departments Strip */}
      {departments.length > 0 && (
        <section className="py-16 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-khair-botanical">
                  {t.clinicalSpecialitiesBadge}
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-khair-deepForest">
                  {t.ourClinicalDepartments}
                </h2>
              </div>
              <Link
                href={`/${appLocale}/departments`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-khair-deepForest hover:text-khair-botanical"
              >
                <span>{t.viewAllDepartments}</span>
                <ArrowRight className="w-3.5 h-3.5 text-khair-goldDark rtl:rotate-180" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {departments.map((dept) => (
                <Link
                  key={dept.id}
                  href={`/${appLocale}/departments/${dept.slug}`}
                  className="group p-6 rounded-2xl bg-[#FAF7EF] border border-khair-softBeige hover:border-khair-gold/65 transition-all flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-khair-softBeige flex items-center justify-center text-khair-botanical flex-shrink-0 group-hover:bg-khair-deepForest group-hover:text-white transition-colors">
                    <DepartmentIcon icon={dept.icon} slug={dept.slug} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-serif text-lg font-bold text-khair-deepForest group-hover:text-khair-botanical transition-colors">
                      {dept.name}
                    </h3>
                    <p className="text-xs text-khair-charcoal/70 line-clamp-2 mt-1 leading-relaxed">
                      {dept.short_description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
