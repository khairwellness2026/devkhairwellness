import Link from 'next/link';
import { AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { Department, HomepageSection } from '@/types';
import { ArrowRight, Leaf, Activity, Heart, Stethoscope, HandHelping } from 'lucide-react';

interface DepartmentsGridProps {
  locale: AppLocale;
  departments: Department[];
  section?: HomepageSection;
}

function ZenStonesIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <ellipse cx="12" cy="18" rx="6.5" ry="2.75" />
      <ellipse cx="12" cy="12" rx="4.5" ry="2.25" />
      <ellipse cx="12" cy="7" rx="3" ry="1.75" />
    </svg>
  );
}

export default function DepartmentsGrid({ locale, departments, section }: DepartmentsGridProps) {
  if (section && !section.is_visible) return null;
  const t = getUITranslations(locale);

  const getIcon = (slug: string) => {
    switch (slug) {
      case 'ayurveda-treatments':
        return <Leaf className="w-5 h-5 text-khair-botanical" />;
      case 'physiotherapy-rehabilitation':
        return <Activity className="w-5 h-5 text-khair-botanical" />;
      case 'naturopathy-yoga':
        return <ZenStonesIcon className="w-5 h-5 text-khair-botanical" />;
      case 'lifestyle-clinic':
        return <Heart className="w-5 h-5 text-khair-botanical" />;
      case 'advanced-ano-rectal-clinic':
        return <Stethoscope className="w-5 h-5 text-khair-botanical" />;
      case 'occupational-therapy':
        return <HandHelping className="w-5 h-5 text-khair-botanical" />;
      default:
        return <Leaf className="w-5 h-5 text-khair-botanical" />;
    }
  };

  const badge = section?.subtitle || t.ourDepartmentsBadge;

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center justify-center gap-3">
            <span className="w-8 h-[1px] bg-khair-gold" />
            <span className="text-[11px] sm:text-xs font-bold tracking-[0.2em] uppercase text-khair-deepForest">
              {badge}
            </span>
            <span className="w-8 h-[1px] bg-khair-gold" />
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-khair-deepForest leading-tight">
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
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-3.5 lg:gap-3 xl:gap-4">
          {departments.map((dept) => (
            <Link
              key={dept.id}
              href={`/${locale}/departments/${dept.slug}`}
              className="bg-[#FAF7EF] rounded-[20px] sm:rounded-[22px] lg:rounded-[24px] border border-khair-softBeige/90 shadow-[0_4px_20px_-4px_rgba(7,61,44,0.07)] flex flex-col overflow-hidden hover:shadow-lg transition-all duration-300"
            >
              <div className="relative w-full flex-shrink-0" style={{ height: 'clamp(130px, 22vw, 220px)' }}>
                {dept.featured_image ? (
                  <img
                    src={dept.featured_image}
                    alt={dept.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-khair-warmIvory to-khair-softBeige/60 p-3 text-center">
                    <span className="text-[10px] font-semibold text-khair-deepForest/70 uppercase tracking-wider">
                      {dept.name}
                    </span>
                  </div>
                )}
              </div>

              <div className="relative flex flex-col flex-1 px-3 sm:px-3.5 lg:px-3 xl:px-4 pb-2 pt-5">
                <div className="absolute -top-[16px] left-3 sm:left-3.5 rtl:left-auto rtl:right-3 sm:rtl:right-3.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white shadow-sm border border-khair-gold/40 flex items-center justify-center text-khair-botanical z-10">
                  {getIcon(dept.slug)}
                </div>
                <h3 className="font-serif text-[13px] sm:text-[14px] lg:text-[14px] xl:text-[15px] font-bold text-khair-deepForest leading-snug mb-1">
                  {dept.name}
                </h3>
                <p className="text-[10px] sm:text-[11px] text-khair-charcoal/75 leading-relaxed line-clamp-2 sm:line-clamp-3">
                  {dept.short_description}
                </p>
              </div>

              <div className="px-3 sm:px-3.5 lg:px-3 xl:px-4 pb-3 sm:pb-4 pt-1 flex justify-end">
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-khair-gold/60 text-khair-goldDark flex items-center justify-center">
                  <ArrowRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 rtl:rotate-180" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
