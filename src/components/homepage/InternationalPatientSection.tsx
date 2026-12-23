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

  const phonePrimary = settings?.phone_primary || '+91 89215 46584';
  const cleanPhone = phonePrimary.replace(/\s+/g, '');
  const whatsappNumber = settings?.whatsapp_number || '+91 89215 46584';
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
      className="py-11 sm:py-20 lg:py-24 bg-[#FAF7EF] border-y border-khair-softBeige"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7 sm:space-y-12">
        {/* Clean Editorial Header + Direct Enquiry Actions */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 lg:gap-10">
          <div className="max-w-2xl space-y-2.5 sm:space-y-3">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-5 sm:w-6 h-[1px] bg-khair-gold" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-khair-botanical">
                {badge}
              </span>
            </div>

            <h2 className="font-serif text-[27px] sm:text-4xl lg:text-[42px] font-bold tracking-tight text-khair-deepForest leading-[1.15]">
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

            <p className="text-[13px] sm:text-sm text-khair-charcoal/75 leading-relaxed max-w-xl">
              {description}
            </p>
          </div>

          {/* Direct WhatsApp & Phone Enquiry Actions — balanced 2-col touch grid on mobile */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 w-full lg:w-auto flex-shrink-0">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 pl-2 pr-3.5 sm:pl-2.5 sm:pr-5 rtl:pl-3.5 rtl:pr-2 sm:rtl:pl-5 sm:rtl:pr-2.5 py-2.5 sm:py-2 rounded-full bg-khair-deepForest hover:bg-khair-darkGreen text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors active:scale-[0.98]"
            >
              <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#25D366] text-white flex items-center justify-center flex-shrink-0">
                <WhatsAppIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </span>
              <span className="truncate">{whatsappButtonLabel}</span>
            </a>

            <a
              href={`tel:${cleanPhone}`}
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-full bg-white hover:bg-khair-warmIvory border border-khair-softBeige hover:border-khair-gold/60 text-khair-deepForest text-xs sm:text-sm font-semibold transition-colors active:scale-[0.98]"
            >
              <Phone className="w-3.5 h-3.5 text-khair-goldDark flex-shrink-0" />
              <span dir="ltr" className="truncate">{phonePrimary}</span>
            </a>
          </div>
        </div>

        {/* 3 Clean Architectural Cards — compact horizontal luxury layout on mobile, 3-col on desktop */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-6">
          {highlights.map((item, idx) => (
            <div
              key={item.key || idx}
              className="bg-white rounded-2xl p-4 sm:p-7 border border-khair-softBeige hover:border-khair-gold/60 hover:shadow-[0_10px_30px_-14px_rgba(7,61,44,0.1)] transition-all duration-300 flex flex-row md:flex-col items-start md:justify-between gap-3.5 md:gap-0 md:space-y-5"
            >
              <div className="flex items-center justify-between md:w-full flex-shrink-0">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FAF7EF] border border-khair-softBeige flex items-center justify-center">
                  {getIcon(item.key, idx)}
                </div>
                <span className="hidden md:inline font-serif text-sm font-semibold text-khair-goldDark/80">
                  0{idx + 1}
                </span>
              </div>

              <div className="space-y-1 sm:space-y-2 flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-serif text-[19px] sm:text-2xl font-bold text-khair-deepForest leading-snug">
                    {item.title}
                  </h3>
                  <span className="md:hidden font-serif text-xs font-semibold text-khair-goldDark/75 flex-shrink-0">
                    0{idx + 1}
                  </span>
                </div>
                <p className="text-[12.5px] sm:text-sm text-khair-charcoal/75 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Quiet International Services Strip */}
        <div className="pt-5 sm:pt-6 border-t border-khair-softBeige flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
          <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-2 text-[11.5px] sm:text-xs text-khair-charcoal/80">
            {servicesLine.map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-1.5 sm:gap-2 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-khair-gold flex-shrink-0" />
                <span>{item}</span>
              </span>
            ))}
          </div>

          <Link
            href={ctaHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-khair-deepForest hover:text-khair-botanical transition-colors flex-shrink-0 self-start sm:self-auto"
          >
            <span>{t.planYourVisit}</span>
            <ArrowRight className="w-3.5 h-3.5 text-khair-goldDark rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </section>
  );
}
