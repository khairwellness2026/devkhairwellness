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
    <section className="py-12 sm:py-20 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-7 sm:mb-14">
          <div className="max-w-2xl space-y-2.5 sm:space-y-3">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-5 sm:w-6 h-[1px] bg-khair-gold" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-khair-botanical">
                {badge}
              </span>
            </div>
            <h2 className="font-serif text-[27px] sm:text-4xl lg:text-[42px] font-bold tracking-tight text-khair-deepForest leading-[1.15]">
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
              <p className="text-[13px] sm:text-sm text-khair-charcoal/75 max-w-xl leading-relaxed">
                {description}
              </p>
            )}
          </div>

          <Link
            href={ctaHref}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 text-xs font-semibold text-khair-deepForest bg-[#FAF7EF] hover:bg-khair-softBeige/70 border border-khair-softBeige hover:border-khair-gold/55 rounded-full transition-colors group self-start md:self-auto flex-shrink-0"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5 text-khair-goldDark group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 rtl:rotate-180 transition-transform" />
          </Link>
        </div>

        {/* Crisp 2-col boutique grid on mobile (360px+), 3-col on desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-7">
          {departments.map((dept) => (
            <Link
              key={dept.id}
              href={`/${locale}/departments/${dept.slug}`}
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
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-khair-warmIvory to-khair-softBeige/60 p-3 text-center">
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

                <h3 className="font-serif text-[16px] sm:text-[22px] font-bold text-khair-deepForest group-hover:text-khair-botanical transition-colors leading-[1.2] mb-1.5 sm:mb-2">
                  {dept.name}
                </h3>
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
    </section>
  );
}
