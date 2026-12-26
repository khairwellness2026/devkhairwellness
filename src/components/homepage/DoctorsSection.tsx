import Link from 'next/link';
import { AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { localizeHref } from '@/lib/security/rateLimit';
import { Doctor, HomepageSection } from '@/types';
import { ArrowRight, User } from 'lucide-react';

interface DoctorsSectionProps {
  locale: AppLocale;
  doctors: Doctor[];
  section?: HomepageSection;
}

export default function DoctorsSection({ locale, doctors, section }: DoctorsSectionProps) {
  if (section && !section.is_visible) return null;
  const t = getUITranslations(locale);
  const displayDoctors = doctors.slice(0, 4);
  const desktopGridCols = displayDoctors.length === 4 ? 'md:grid-cols-2' : 'md:grid-cols-3';

  const badge = section?.subtitle || t.ourDoctorsBadge;
  const heading = section?.title || t.meetOurExperts;
  const description = section?.description?.trim();
  const ctaLabel = section?.cta_label || t.viewAllDoctors;
  const ctaHref = localizeHref(section?.cta_link, locale, '/doctors');

  return (
    <section className="py-12 sm:py-20 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 sm:gap-5 mb-7 sm:mb-12">
          <div className="space-y-2 sm:space-y-2.5 max-w-xl">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-5 sm:w-6 h-[1px] bg-khair-gold" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-khair-botanical">
                {badge}
              </span>
            </div>
            <h2 className="font-serif text-[27px] sm:text-4xl lg:text-[42px] font-bold tracking-tight text-khair-deepForest leading-[1.15]">
              {heading}
            </h2>
            {description && (
              <p className="text-[13px] sm:text-sm text-khair-charcoal/75 leading-relaxed">
                {description}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between w-full sm:w-auto gap-4">
            <span className="md:hidden text-[11px] text-khair-goldDark font-medium tracking-wide">
              {t.swipeToExplore}
            </span>
            <Link
              href={ctaHref}
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 text-xs font-semibold text-khair-deepForest bg-[#FAF7EF] hover:bg-khair-softBeige/70 border border-khair-softBeige hover:border-khair-gold/55 rounded-full transition-colors group flex-shrink-0"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 text-khair-goldDark group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 rtl:rotate-180 transition-transform" />
            </Link>
          </div>
        </div>

        {displayDoctors.length > 0 ? (
          <div className={`flex md:grid ${desktopGridCols} gap-3.5 sm:gap-6 overflow-x-auto md:overflow-visible pb-2 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 snap-x snap-mandatory scrollbar-none`}>
            {displayDoctors.map((doc) => (
              <Link
                key={doc.id}
                href={`/${locale}/doctors/${doc.slug}`}
                className="group w-[84vw] max-w-[330px] md:w-auto md:max-w-none flex-shrink-0 snap-start bg-[#FAF7EF]/70 hover:bg-white rounded-2xl p-5 sm:p-7 border border-khair-softBeige hover:border-khair-gold/60 hover:shadow-[0_12px_32px_-12px_rgba(7,61,44,0.1)] transition-all duration-300 flex flex-col justify-between space-y-5 active:scale-[0.99]"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start gap-3.5 sm:gap-4">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border border-khair-softBeige group-hover:border-khair-gold/60 flex items-center justify-center text-khair-botanical overflow-hidden flex-shrink-0 transition-colors">
                      {doc.photo_url &&
                      doc.photo_url.includes('/') &&
                      !doc.photo_url.endsWith('/khair-emblem.png') ? (
                        <img
                          src={doc.photo_url}
                          alt={doc.name}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-6 h-6 sm:w-7 sm:h-7 text-khair-botanical" strokeWidth={1.6} />
                      )}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <h3 className="font-serif text-[19px] sm:text-xl font-bold text-khair-deepForest group-hover:text-khair-botanical transition-colors leading-snug">
                        {doc.name}
                      </h3>
                      <p className="text-xs font-semibold text-khair-goldDark leading-snug">
                        {doc.specialization}
                      </p>
                      <p className="text-xs text-khair-charcoal/70">{doc.qualifications}</p>
                    </div>
                  </div>

                  {doc.biography && (
                    <p className="text-xs text-khair-charcoal/75 leading-relaxed line-clamp-2">
                      {doc.biography}
                    </p>
                  )}
                </div>

                <div className="pt-3.5 sm:pt-4 border-t border-khair-softBeige/80 flex items-center justify-between gap-2 text-xs">
                  {doc.experience_years > 0 ? (
                    <span className="text-khair-charcoal/70 font-medium">
                      {doc.experience_years}+ {t.experienceYears}
                    </span>
                  ) : (
                    <span className="text-khair-charcoal/65 font-medium truncate">
                      {doc.qualifications}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 font-semibold text-khair-deepForest group-hover:text-khair-botanical transition-colors flex-shrink-0">
                    <span>{t.viewProfile}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-khair-goldDark group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 rtl:rotate-180 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="py-12 sm:py-16 text-center bg-[#FAF7EF]/50 rounded-2xl border border-khair-softBeige p-8 space-y-2">
            <User className="w-8 h-8 text-gray-400 mx-auto" />
            <p className="text-xs text-gray-500">{t.emptyNotice}</p>
          </div>
        )}
      </div>
    </section>
  );
}
