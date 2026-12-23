import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LOCALES, isValidLocale, AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { buildPageMetadata, getSiteUrl, serializeJsonLd } from '@/lib/seo/metadata';
import {
  LOCATION_SLUGS,
  LOCATION_PAGES,
  getLocationConfig,
  getLocationsHubCopy,
} from '@/lib/seo/locations';
import {
  buildBreadcrumbSchema,
  buildClinicSchema,
  buildFaqSchema,
} from '@/lib/seo/schema';
import {
  getDepartments,
  getSeoMetadata,
  getSiteSettings,
  getSocialLinks,
} from '@/services/contentService';
import DepartmentIcon from '@/components/icons/DepartmentIcon';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  MapPin,
  Navigation,
  Phone,
} from 'lucide-react';
import type { Metadata } from 'next';

export const revalidate = 60;

export function generateStaticParams() {
  const params: Array<{ locale: AppLocale; slug: string }> = [];
  for (const locale of LOCALES) {
    for (const slug of LOCATION_SLUGS) {
      params.push({ locale, slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const appLocale: AppLocale = isValidLocale(locale) ? locale : 'en';
  const loc = getLocationConfig(slug);
  if (!loc) return { title: 'Location Not Found | KHAIR International' };

  const copy = loc.locales[appLocale];
  const seo = await getSeoMetadata(`/locations/${slug}`, appLocale);

  return buildPageMetadata({
    locale: appLocale,
    routePath: `/locations/${slug}`,
    seo,
    fallbackTitle: copy.metaTitle,
    fallbackDescription: copy.metaDescription,
    fallbackImage: loc.heroImage,
    keywords: copy.keywords,
  });
}

export default async function LocationDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();
  const loc = getLocationConfig(slug);
  if (!loc) notFound();

  const appLocale = locale as AppLocale;
  const t = getUITranslations(appLocale);
  const hub = getLocationsHubCopy(appLocale);
  const copy = loc.locales[appLocale];

  const [settings, socialLinks, departments] = await Promise.all([
    getSiteSettings(),
    getSocialLinks(),
    getDepartments(appLocale),
  ]);

  const siteUrl = getSiteUrl();
  const phonePrimary = settings?.phone_primary || '+91 89215 46584';
  const cleanPhone = phonePrimary.replace(/\s+/g, '');
  const cleanWhatsApp = (settings?.whatsapp_number || phonePrimary).replace(/[^0-9]/g, '');
  const address = settings?.address_line || t.defaultAddress;
  const siblingSlugs = LOCATION_SLUGS.filter((s) => s !== loc.slug);

  const clinicLd = buildClinicSchema({
    locale: appLocale,
    settings,
    socialLinks,
    imageUrl: loc.heroImage,
    pageUrl: `${siteUrl}/${appLocale}/locations/${loc.slug}`,
    descriptionOverride: copy.metaDescription,
  });

  const breadcrumbLd = buildBreadcrumbSchema([
    { name: t.home, url: `${siteUrl}/${appLocale}` },
    { name: hub.locationsNavLabel, url: `${siteUrl}/${appLocale}/locations` },
    { name: copy.shortName, url: `${siteUrl}/${appLocale}/locations/${loc.slug}` },
  ]);

  const faqLd = buildFaqSchema(copy.faqs);

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(clinicLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqLd) }}
      />

      {/* 1. Warm Ivory Editorial Hero */}
      <section className="py-14 sm:py-20 bg-[#FAF7EF] border-b border-khair-softBeige">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-khair-charcoal/65 mb-8"
          >
            <Link href={`/${appLocale}`} className="hover:text-khair-deepForest transition-colors">
              {t.home}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-khair-goldDark/60 rtl:rotate-180" />
            <Link
              href={`/${appLocale}/locations`}
              className="hover:text-khair-deepForest transition-colors"
            >
              {hub.locationsNavLabel}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-khair-goldDark/60 rtl:rotate-180" />
            <span className="font-semibold text-khair-deepForest">{copy.shortName}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2.5">
                <span className="w-6 h-[1.5px] bg-khair-gold" />
                <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-khair-botanical">
                  {copy.badge}
                </span>
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-khair-deepForest leading-[1.12]">
                {copy.h1}
              </h1>

              <p className="font-serif italic text-base sm:text-lg text-khair-goldDark leading-relaxed">
                {copy.subtitle}
              </p>

              <p className="text-sm sm:text-base text-khair-charcoal/80 leading-relaxed max-w-2xl">
                {copy.intro}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href={`/${appLocale}/contact#book-appointment`}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-khair-deepForest hover:bg-khair-darkGreen text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <span>{t.bookConsultation}</span>
                  <ArrowRight className="w-4 h-4 text-khair-goldLight rtl:rotate-180" />
                </Link>
                <a
                  href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(copy.waPrefill)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white hover:bg-khair-warmIvory border border-khair-softBeige text-khair-deepForest text-xs sm:text-sm font-semibold transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                  <span>{t.chatOnWhatsApp}</span>
                </a>
                <a
                  href={`tel:${cleanPhone}`}
                  className="inline-flex items-center gap-2 px-4 py-3.5 text-xs sm:text-sm font-semibold text-khair-deepForest hover:text-khair-botanical transition-colors"
                >
                  <Phone className="w-4 h-4 text-khair-goldDark" />
                  <span dir="ltr">{phonePrimary}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden border border-khair-gold/30 bg-white p-2.5 shadow-[0_14px_38px_-14px_rgba(7,61,44,0.14)]">
                <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-khair-softBeige/30">
                  <img
                    src={loc.heroImage}
                    alt={copy.h1}
                    fetchPriority="high"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="px-3 pt-3 pb-1 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-1.5 text-khair-deepForest font-semibold min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-khair-goldDark flex-shrink-0" />
                    <span className="truncate">{address}</span>
                  </div>
                  <a
                    href={loc.mapQuery}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-khair-botanical hover:underline font-semibold flex-shrink-0"
                  >
                    <Navigation className="w-3 h-3" />
                    <span>Maps</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* 3-Column Distance & Convenience Strip */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {copy.distances.map((metric, idx) => (
              <div
                key={idx}
                className="p-5 sm:p-6 rounded-2xl bg-white border border-khair-softBeige space-y-1.5"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-khair-botanical">
                  {metric.label}
                </p>
                <p className="font-serif text-2xl font-bold text-khair-deepForest">
                  {metric.value}
                </p>
                <p className="text-xs text-khair-charcoal/70 leading-relaxed">{metric.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Regional Care Overview & Key Highlights */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-khair-deepForest leading-tight">
              {copy.overviewHeading}
            </h2>
            <div className="space-y-4 text-sm sm:text-[15px] text-khair-charcoal/80 leading-7">
              {copy.paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#FAF7EF] border border-khair-softBeige space-y-5">
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-khair-deepForest">
                {copy.highlightsHeading}
              </h3>
              <ul className="space-y-3.5">
                {copy.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-khair-charcoal/85">
                    <span className="w-5 h-5 rounded-full bg-khair-botanical/15 text-khair-botanical flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[2.5]" />
                    </span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Live Supabase Clinical Departments Grid */}
      {departments.length > 0 && (
        <section className="py-16 sm:py-20 bg-[#FAF7EF]/70 border-y border-khair-softBeige">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl space-y-2.5">
              <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-khair-botanical">
                {t.clinicalSpecialitiesBadge}
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-khair-deepForest">
                {copy.departmentsHeading}
              </h2>
              <p className="text-sm text-khair-charcoal/75 leading-relaxed">
                {copy.departmentsIntro}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {departments.map((dept) => (
                <Link
                  key={dept.id}
                  href={`/${appLocale}/departments/${dept.slug}`}
                  className="group p-6 rounded-2xl bg-white border border-khair-softBeige hover:border-khair-gold/70 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-[#FAF7EF] border border-khair-softBeige text-khair-botanical flex items-center justify-center group-hover:bg-khair-deepForest group-hover:text-white transition-colors">
                      <DepartmentIcon icon={dept.icon} slug={dept.slug} className="w-5 h-5" />
                    </div>
                    <h3 className="font-serif text-xl font-bold text-khair-deepForest group-hover:text-khair-botanical transition-colors">
                      {dept.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-khair-charcoal/70 leading-relaxed line-clamp-3">
                      {dept.short_description}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-khair-deepForest group-hover:text-khair-botanical pt-3 border-t border-khair-softBeige/70">
                    <span>{t.exploreDepartment}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-khair-goldDark rtl:rotate-180" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Location-Specific FAQs (matches FAQPage JSON-LD 1-to-1) */}
      <section className="py-16 sm:py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-khair-botanical">
            FAQ
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-khair-deepForest">
            {copy.faqHeading}
          </h2>
        </div>

        <div className="divide-y divide-khair-softBeige border-y border-khair-softBeige">
          {copy.faqs.map((faq, idx) => (
            <details key={idx} open={idx === 0} className="group py-5">
              <summary className="list-none flex items-center justify-between gap-4 cursor-pointer select-none">
                <h3 className="font-serif text-lg sm:text-xl font-bold text-khair-deepForest group-hover:text-khair-botanical transition-colors">
                  {faq.question}
                </h3>
                <ChevronDown className="w-4 h-4 text-khair-goldDark flex-shrink-0 transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="pt-3 text-sm text-khair-charcoal/80 leading-relaxed pr-6 rtl:pr-0 rtl:pl-6">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* 5. Other Locations Cross-Links */}
      <section className="py-14 bg-[#FAF7EF] border-t border-khair-softBeige">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-bold text-khair-deepForest">
              {hub.otherLocationsHeading}
            </h2>
            <Link
              href={`/${appLocale}/locations`}
              className="text-xs font-bold text-khair-botanical hover:underline inline-flex items-center gap-1"
            >
              <span>{hub.locationsNavLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {siblingSlugs.map((otherSlug) => {
              const other = LOCATION_PAGES[otherSlug];
              const otherCopy = other.locales[appLocale];
              return (
                <Link
                  key={otherSlug}
                  href={`/${appLocale}/locations/${otherSlug}`}
                  className="group p-5 rounded-2xl bg-white border border-khair-softBeige hover:border-khair-gold/70 transition-all flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-khair-botanical truncate">
                      {otherCopy.badge}
                    </p>
                    <p className="font-serif text-lg font-bold text-khair-deepForest group-hover:text-khair-botanical mt-0.5 truncate">
                      {otherCopy.shortName}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-khair-goldDark flex-shrink-0 rtl:rotate-180 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Direct Consultation CTA Band */}
      <section className="py-16 bg-khair-deepForest text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            {t.aboutCtaHeading}
          </h2>
          <p className="text-sm text-khair-warmIvory/80 max-w-xl mx-auto leading-relaxed">
            {t.scheduleIntakeDesc}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/${appLocale}/contact#book-appointment`}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-khair-warmIvory hover:bg-white text-khair-deepForest text-sm font-semibold transition-colors"
            >
              <span>{t.consultationCTA}</span>
              <ArrowRight className="w-4 h-4 text-khair-goldDark rtl:rotate-180" />
            </Link>
            <a
              href={`tel:${cleanPhone}`}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold transition-colors"
            >
              <Phone className="w-4 h-4 text-khair-goldLight" />
              <span dir="ltr">{phonePrimary}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
