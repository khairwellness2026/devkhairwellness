import Link from 'next/link';
import { AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { localizeHref } from '@/lib/security/rateLimit';
import { HomepageSection } from '@/types';
import { ArrowRight } from 'lucide-react';

interface HeroProps {
  locale: AppLocale;
  section?: HomepageSection;
}

export default function HeroSection({ locale, section }: HeroProps) {
  if (section && !section.is_visible) return null;

  const t = getUITranslations(locale);

  const isFallback = !section;
  const title = section?.title || (isFallback ? t.heroFallbackTitle : '');
  const subtitle = section?.subtitle || (isFallback ? t.heroFallbackSubtitle : '');
  const description = section?.description || (isFallback ? t.heroFallbackDesc : '');
  const ctaLabel = section?.cta_label || t.bookAppointment;
  const ctaLink = localizeHref(section?.cta_link, locale, '/contact#book-appointment');
  const secondaryLabel = section?.content?.secondary_cta_label || t.ourServices;
  const secondaryLink = localizeHref(section?.content?.secondary_cta_link, locale, '/departments');

  const rawDesktop = section?.image_url || (isFallback ? '/images/hero/hero-ayurveda-still-life.jpg' : undefined);
  const rawMobile = section?.mobile_image_url || section?.metadata?.mobile_image_url || undefined;
  const desktopImage = rawDesktop || rawMobile;
  const mobileSource = rawMobile && rawMobile !== desktopImage ? rawMobile : undefined;

  const parts = title.split('Wellbeing');
  const hasWellbeing = locale === 'en' && title.includes('Wellbeing');

  return (
    <section className="relative w-full overflow-hidden flex items-start sm:items-center bg-khair-warmIvory min-h-[480px] sm:min-h-[540px] lg:min-h-[600px]">
      {desktopImage ? (
        <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
          <picture className="block w-full h-full">
            {mobileSource && <source media="(max-width: 767px)" srcSet={mobileSource} />}
            <img
              src={desktopImage}
              alt={title || t.heroImageAlt}
              fetchPriority="high"
              className="w-full h-full object-cover object-center md:object-right md:rtl:object-left"
            />
          </picture>
          {/* Gentle warm-ivory editorial scrim so dark serif typography always reads effortlessly */}
          <div className="hidden md:block absolute inset-0 bg-gradient-to-r rtl:bg-gradient-to-l from-[#FAF7EF]/92 via-[#FAF7EF]/68 to-transparent" />
          <div className="md:hidden absolute inset-0 bg-gradient-to-b from-[#FAF7EF]/88 via-[#FAF7EF]/55 to-transparent" />
        </div>
      ) : (
        <div className="absolute inset-0 w-full h-full bg-khair-warmIvory" />
      )}

      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-12 pb-16 sm:py-20 lg:py-24">
        <div className="w-full max-w-[300px] xs:max-w-sm sm:max-w-lg lg:max-w-xl space-y-5 sm:space-y-6">
          {subtitle && (
            <div className="inline-flex items-center gap-2.5">
              <span className="w-6 h-[1px] bg-khair-gold flex-shrink-0" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-khair-botanical">
                {subtitle}
              </span>
            </div>
          )}

          {title && (
            <h1 className="font-serif text-[32px] xs:text-[36px] sm:text-5xl lg:text-[56px] font-bold tracking-tight text-khair-deepForest leading-[1.15] sm:leading-[1.1]">
              {hasWellbeing ? (
                <>
                  <span className="block sm:inline">
                    {parts[0].trim().split(' ').slice(0, 2).join(' ')}
                  </span>
                  <span className="block sm:inline sm:before:content-['_']">
                    {parts[0].trim().split(' ').slice(2).join(' ')}
                    {parts[0].trim().split(' ').slice(2).length > 0 ? ' ' : ''}
                    <span className="italic font-normal text-khair-botanical underline decoration-khair-gold/45 underline-offset-4 sm:underline-offset-8">
                      Wellbeing
                    </span>
                    {parts[1]}
                  </span>
                </>
              ) : (
                title
              )}
            </h1>
          )}

          {description && (
            <p className="text-xs sm:text-[15px] text-khair-charcoal/80 leading-relaxed line-clamp-3 sm:line-clamp-none max-w-lg">
              {description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={ctaLink}
              className="group inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-full shadow-sm transition-colors duration-200"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-khair-goldLight group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 rtl:rotate-180 transition-transform flex-shrink-0" />
            </Link>

            {secondaryLabel && (
              <Link
                href={secondaryLink}
                className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-khair-deepForest bg-white/90 hover:bg-white rounded-full border border-khair-softBeige hover:border-khair-gold/60 transition-colors duration-200"
              >
                <span>{secondaryLabel}</span>
              </Link>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-2.5 pt-1 text-xs text-khair-deepForest/75 font-medium">
            <span className="w-5 h-[1px] bg-khair-gold flex-shrink-0" />
            <span>{t.heroTrustLine}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
