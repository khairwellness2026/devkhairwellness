import Link from 'next/link';
import { AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { localizeHref } from '@/lib/security/rateLimit';
import { Department, HomepageSection } from '@/types';
import DepartmentIcon from '@/components/icons/DepartmentIcon';
import { ArrowRight } from 'lucide-react';

interface DepartmentsGridProps {
  locale: AppLocale;
  departments: Department[];
  section?: HomepageSection;
}

export default function DepartmentsGrid({ locale, departments, section }: DepartmentsGridProps) {
  if (section && !section.is_visible) return null;
  const t = getUITranslations(locale);

  const badge = section?.subtitle || t.ourDepartmentsBadge;
  const description = section?.description?.trim();
  const ctaLabel = section?.cta_label?.trim() || t.viewAllDepartments;
  const ctaHref = localizeHref(section?.cta_link, locale, '/departments');

  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-14">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-6 h-[1px] bg-khair-gold" />
              <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-khair-botanical">
                {badge}
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-khair-deepForest leading-[1.15]">
              {section?.title ? (
                section.title
              ) : (
                <>
                  {t.departmentsHeadingPrefix}{' '}
                  <span className="italic font-normal text-khair-goldDark font-serif">
                    {t.departmentsHeadingAccent}
                  </span>
                </>
              )}
            </h2>
            {description && (
              <p className="text-sm text-khair-charcoal/75 max-w-xl leading-relaxed">
                {description}
              </p>
            )}
          </div>

          <Link
            href={ctaHref}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-khair-deepForest bg-[#FAF7EF] hover:bg-khair-softBeige/70 border border-khair-softBeige hover:border-khair-gold/55 rounded-full transition-colors group self-start md:self-auto flex-shrink-0"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5 text-khair-goldDark group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 rtl:rotate-180 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-7">
          {departments.map((dept) => (
            <Link
              key={dept.id}
              href={`/${locale}/departments/${dept.slug}`}
              className="group bg-[#FAF7EF]/70 hover:bg-white rounded-2xl border border-khair-softBeige hover:border-khair-gold/60 shadow-[0_2px_12px_-4px_rgba(7,61,44,0.05)] hover:shadow-[0_14px_34px_-14px_rgba(7,61,44,0.14)] flex flex-col overflow-hidden transition-all duration-300"
            >
              <div className="relative aspect-[16/10] w-full flex-shrink-0 overflow-hidden bg-khair-softBeige/40">
                {dept.featured_image ? (
                  <img
                    src={dept.featured_image}
                    alt={dept.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-khair-warmIvory to-khair-softBeige/60 p-4 text-center">
                    <span className="text-xs font-semibold text-khair-deepForest/70 uppercase tracking-wider">
                      {dept.name}
                    </span>
                  </div>
                )}
              </div>

              <div className="relative flex flex-col flex-1 px-5 sm:px-6 pb-5 pt-7">
                <div className="absolute -top-5 left-5 sm:left-6 rtl:left-auto rtl:right-5 sm:rtl:right-6 w-10 h-10 rounded-xl bg-white shadow-sm border border-khair-softBeige group-hover:border-khair-gold/60 flex items-center justify-center text-khair-botanical transition-colors">
                  <DepartmentIcon
                    icon={dept.icon}
                    slug={dept.slug}
                    className="w-5 h-5 text-khair-botanical"
                  />
                </div>

                <h3 className="font-serif text-xl sm:text-[22px] font-bold text-khair-deepForest group-hover:text-khair-botanical transition-colors leading-snug mb-2">
                  {dept.name}
                </h3>
                <p className="text-xs sm:text-[13px] text-khair-charcoal/75 leading-relaxed line-clamp-2 flex-1">
                  {dept.short_description}
                </p>

                <div className="mt-5 pt-4 border-t border-khair-softBeige/80 flex items-center justify-between text-xs font-semibold text-khair-deepForest">
                  <span className="group-hover:text-khair-botanical transition-colors">
                    {t.exploreDepartment}
                  </span>
                  <span className="w-7 h-7 rounded-full border border-khair-softBeige group-hover:border-khair-deepForest group-hover:bg-khair-deepForest text-khair-goldDark group-hover:text-white flex items-center justify-center transition-colors">
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
