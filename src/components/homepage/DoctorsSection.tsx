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
  const displayDoctors = doctors.slice(0, 3);

  const badge = section?.subtitle || t.ourDoctorsBadge;
  const heading = section?.title || t.meetOurExperts;
  const description = section?.description?.trim();
  const ctaLabel = section?.cta_label || t.viewAllDoctors;
  const ctaHref = localizeHref(section?.cta_link, locale, '/doctors');

  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-5 mb-12">
          <div className="space-y-2.5 max-w-xl">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-6 h-[1px] bg-khair-gold" />
              <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-khair-botanical">
                {badge}
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-khair-deepForest leading-[1.15]">
              {heading}
            </h2>
            {description && (
              <p className="text-sm text-khair-charcoal/75 leading-relaxed">{description}</p>
            )}
          </div>

          <Link
            href={ctaHref}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-khair-deepForest bg-[#FAF7EF] hover:bg-khair-softBeige/70 border border-khair-softBeige hover:border-khair-gold/55 rounded-full transition-colors group flex-shrink-0"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5 text-khair-goldDark group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 rtl:rotate-180 transition-transform" />
          </Link>
        </div>

        {displayDoctors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayDoctors.map((doc) => (
              <Link
                key={doc.id}
                href={`/${locale}/doctors/${doc.slug}`}
                className="group bg-[#FAF7EF]/60 hover:bg-white rounded-2xl p-6 sm:p-7 border border-khair-softBeige hover:border-khair-gold/60 hover:shadow-[0_12px_32px_-12px_rgba(7,61,44,0.1)] transition-all duration-300 flex flex-col justify-between space-y-6"
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-white border border-khair-softBeige group-hover:border-khair-gold/60 flex items-center justify-center text-khair-botanical overflow-hidden flex-shrink-0 transition-colors">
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
                      <User className="w-7 h-7 text-khair-botanical" strokeWidth={1.6} />
                    )}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <h3 className="font-serif text-xl font-bold text-khair-deepForest group-hover:text-khair-botanical transition-colors leading-snug">
                      {doc.name}
                    </h3>
                    <p className="text-xs font-semibold text-khair-goldDark">
                      {doc.specialization}
                    </p>
                    <p className="text-xs text-khair-charcoal/70">{doc.qualifications}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-khair-softBeige/80 flex items-center justify-between text-xs">
                  <span className="text-khair-charcoal/70 font-medium">
                    {doc.experience_years}+ {t.experienceYears}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-khair-deepForest group-hover:text-khair-botanical transition-colors">
                    <span>{t.viewProfile}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-khair-goldDark group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 rtl:rotate-180 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="py-16 text-center bg-[#FAF7EF]/50 rounded-2xl border border-khair-softBeige p-8 space-y-2">
            <User className="w-8 h-8 text-gray-400 mx-auto" />
            <p className="text-xs text-gray-500">{t.emptyNotice}</p>
          </div>
        )}
      </div>
    </section>
  );
}
