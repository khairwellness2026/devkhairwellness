import Link from 'next/link';
import { AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { localizeHref } from '@/lib/security/rateLimit';
import { HomepageSection, SiteSettings } from '@/types';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';
import { Plane, BedDouble, Car, Phone, ArrowRight } from 'lucide-react';

interface InternationalPatientSectionProps {
  locale: AppLocale;
  section?: HomepageSection;
  settings?: SiteSettings | null;
}

interface HighlightItem {
  key?: string;
  title: string;
  desc: string;
}

export default function InternationalPatientSection({
  locale,
  section,
  settings,
}: InternationalPatientSectionProps) {
  if (section && !section.is_visible) return null;

  const t = getUITranslations(locale);

  const phonePrimary = settings?.phone_primary || '+91 94473 60870';
  const cleanPhone = phonePrimary.replace(/\s+/g, '');
  const whatsappNumber = settings?.whatsapp_number || '+91 94473 60870';
  const cleanWhatsApp = whatsappNumber.replace(/[^0-9]/g, '');

  const badge = section?.subtitle || t.intlPatientsBadge;
  const rawTitle = section?.title || t.intlPatientsHeading;
  const description = section?.description || t.intlPatientsDesc;
  const whatsappButtonLabel = section?.cta_label?.trim() || t.liveWhatsappHeading;
  const ctaHref = localizeHref(section?.cta_link, locale, '/contact#book-appointment');

  const defaultHighlights: HighlightItem[] = [
    {
      key: 'airport',
      title: t.nearAirportTitle,
      desc: t.nearAirportDesc,
    },
    {
      key: 'rooms',
      title: t.highQualityRoomsTitle,
      desc: t.highQualityRoomsDesc,
    },
    {
      key: 'travel',
      title: t.travelConvenienceTitle,
      desc: t.travelConvenienceDesc,
    },
  ];

  const rawHighlights: HighlightItem[] = Array.isArray(section?.content?.highlights)
    ? section.content.highlights.filter(
        (item: unknown): item is HighlightItem =>
          Boolean(item) &&
          typeof item === 'object' &&
          (Boolean((item as HighlightItem).title) || Boolean((item as HighlightItem).desc))
      )
    : [];

  const highlights: HighlightItem[] =
    rawHighlights.length > 0
      ? rawHighlights.slice(0, 3).map((item, idx) => ({
          key: item.key || defaultHighlights[idx]?.key,
          title: item.title || defaultHighlights[idx]?.title || '',
          desc: item.desc || defaultHighlights[idx]?.desc || '',
        }))
      : defaultHighlights;

  const getIcon = (key: string | undefined, idx: number) => {
    const cls = 'w-5 h-5 text-khair-botanical';
    switch (key) {
      case 'airport':
        return <Plane className={cls} strokeWidth={1.6} />;
      case 'rooms':
        return <BedDouble className={cls} strokeWidth={1.6} />;
      case 'travel':
        return <Car className={cls} strokeWidth={1.6} />;
      default: {
        const icons = [
          <Plane key="a" className={cls} strokeWidth={1.6} />,
          <BedDouble key="r" className={cls} strokeWidth={1.6} />,
          <Car key="t" className={cls} strokeWidth={1.6} />,
        ];
        return icons[idx % 3];
      }
    }
  };

  const rawServices: string[] = Array.isArray(section?.content?.services)
    ? section.content.services
        .filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0)
        .map((s: string) => s.trim())
        .slice(0, 4)
    : [];

  const servicesLine =
    rawServices.length > 0
      ? rawServices
      : [t.intlPerkAirportPickup, t.intlPerkMultilingual, t.intlPerkPreArrival];

  const accentPhrase = 'International Patients';
  const hasAccent = locale === 'en' && rawTitle.includes(accentPhrase);
  const titleParts = hasAccent ? rawTitle.split(accentPhrase) : [rawTitle];

  const waHref = `https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(
    t.waIntlPrefillMessage
  )}`;

  return (
    <section
      id="international-patients"
      className="py-16 sm:py-20 lg:py-24 bg-[#FAF7EF] border-y border-khair-softBeige"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Clean Editorial Header + Direct Enquiry Actions */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-10">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-6 h-[1px] bg-khair-gold" />
              <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-khair-botanical">
                {badge}
              </span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-khair-deepForest leading-[1.15]">
              {hasAccent ? (
                <>
                  {titleParts[0]}
                  <span className="italic font-normal text-khair-goldDark font-serif">
                    {accentPhrase}
                  </span>
                  {titleParts[1]}
                </>
              ) : (
                rawTitle
              )}
            </h2>

            <p className="text-sm text-khair-charcoal/75 leading-relaxed max-w-xl">
              {description}
            </p>
          </div>

          {/* Direct WhatsApp & Phone Enquiry Actions */}
          <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 pl-2.5 pr-5 rtl:pl-5 rtl:pr-2.5 py-2 rounded-full bg-khair-deepForest hover:bg-khair-darkGreen text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
            >
              <span className="w-7 h-7 rounded-full bg-[#25D366] text-white flex items-center justify-center flex-shrink-0">
                <WhatsAppIcon className="w-4 h-4" />
              </span>
              <span>{whatsappButtonLabel}</span>
            </a>

            <a
              href={`tel:${cleanPhone}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-khair-warmIvory border border-khair-softBeige hover:border-khair-gold/60 text-khair-deepForest text-xs sm:text-sm font-semibold transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-khair-goldDark flex-shrink-0" />
              <span dir="ltr">{phonePrimary}</span>
            </a>
          </div>
        </div>

        {/* 3 Clean Architectural Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {highlights.map((item, idx) => (
            <div
              key={item.key || idx}
              className="bg-white rounded-2xl p-6 sm:p-7 border border-khair-softBeige hover:border-khair-gold/60 hover:shadow-[0_10px_30px_-14px_rgba(7,61,44,0.1)] transition-all duration-300 flex flex-col justify-between space-y-5"
            >
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-xl bg-[#FAF7EF] border border-khair-softBeige flex items-center justify-center">
                  {getIcon(item.key, idx)}
                </div>
                <span className="font-serif text-sm font-semibold text-khair-goldDark/80">
                  0{idx + 1}
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-khair-deepForest leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-khair-charcoal/75 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Quiet Single-Line International Services Strip */}
        <div className="pt-6 border-t border-khair-softBeige flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-khair-charcoal/80">
            {servicesLine.map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-2 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-khair-gold flex-shrink-0" />
                <span>{item}</span>
              </span>
            ))}
          </div>

          <Link
            href={ctaHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-khair-deepForest hover:text-khair-botanical transition-colors flex-shrink-0"
          >
            <span>{t.planYourVisit}</span>
            <ArrowRight className="w-3.5 h-3.5 text-khair-goldDark rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </section>
  );
}
