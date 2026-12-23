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
    <section className="relative w-full overflow-hidden flex items-start md:items-center bg-khair-warmIvory min-h-[430px] xs:min-h-[470px] sm:min-h-[540px] lg:min-h-[600px]">
      {desktopImage ? (
        <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
          <picture className="block w-full h-full">
            {mobileSource && <source media="(max-width: 767px)" srcSet={mobileSource} />}
            <img
              src={desktopImage}
              alt={title || t.heroImageAlt}
              fetchPriority="high"
              className="w-full h-full object-cover object-bottom md:object-right md:rtl:object-left"
            />
          </picture>
          {/* Desktop warm-ivory editorial scrim */}
          <div className="hidden md:block absolute inset-0 bg-gradient-to-r rtl:bg-gradient-to-l from-[#FAF7EF]/92 via-[#FAF7EF]/68 to-transparent" />
          {/* Mobile top-only ivory veil so headline & booking CTA sit crisp while bottom imagery glows clearly */}
          <div className="md:hidden absolute inset-0 bg-gradient-to-b from-[#FAF7EF]/95 via-[#FAF7EF]/45 via-42% to-transparent" />
        </div>
      ) : (
        <div className="absolute inset-0 w-full h-full bg-khair-warmIvory" />
      )}

      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-8 pb-40 xs:pb-44 md:py-20 lg:py-24">
        <div className="w-full max-w-[290px] xs:max-w-sm sm:max-w-lg lg:max-w-xl space-y-4 md:space-y-6">
          {subtitle && (
            <div className="inline-flex items-center gap-2">
              <span className="w-5 md:w-6 h-[1.5px] bg-khair-gold flex-shrink-0" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.22em] uppercase text-khair-botanical">
                {subtitle}
              </span>
            </div>
          )}

          {title && (
            <h1 className="font-serif text-[34px] xs:text-[38px] sm:text-5xl lg:text-[56px] font-bold tracking-tight text-khair-deepForest leading-[1.08] sm:leading-[1.1]">
              {hasWellbeing ? (
                <>
                  <span className="block sm:inline">
                    {parts[0].trim().split(' ').slice(0, 2).join(' ')}
                  </span>
                  <span className="block sm:inline sm:before:content-['_']">
                    {parts[0].trim().split(' ').slice(2).join(' ')}
                    {parts[0].trim().split(' ').slice(2).length > 0 ? ' ' : ''}
                    <span className="italic font-normal text-khair-botanical underline decoration-khair-gold/55 underline-offset-4 sm:underline-offset-8">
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

          {/* Description shown on tablet/desktop only — keeps mobile hero clean and legible */}
          {description && (
            <p className="hidden md:block text-[15px] text-khair-charcoal/80 leading-relaxed max-w-lg">
              {description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1 md:pt-1">
            <Link
              href={ctaLink}
              className="group inline-flex items-center gap-2.5 px-6 sm:px-7 py-3 sm:py-3.5 text-[13px] sm:text-sm font-semibold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-full shadow-[0_10px_24px_-8px_rgba(7,61,44,0.45)] sm:shadow-sm transition-all duration-200 active:scale-[0.98]"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="w-4 h-4 text-khair-goldLight group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 rtl:rotate-180 transition-transform flex-shrink-0" />
            </Link>

            {/* Secondary Services button shown on desktop/tablet only — mobile focuses on primary booking CTA */}
            {secondaryLabel && (
              <Link
                href={secondaryLink}
                className="hidden md:inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-khair-deepForest bg-white/90 hover:bg-white rounded-full border border-khair-softBeige hover:border-khair-gold/60 transition-colors duration-200"
              >
                <span>{secondaryLabel}</span>
              </Link>
            )}
          </div>

          <div className="hidden md:flex items-center gap-2.5 pt-1 text-xs text-khair-deepForest/75 font-medium">
            <span className="w-5 h-[1px] bg-khair-gold flex-shrink-0" />
            <span>{t.heroTrustLine}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
