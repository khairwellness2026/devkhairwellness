import { AppLocale } from '@/lib/i18n/config';
import { HomepageSection } from '@/types';
import {
  ShieldCheck,
  Users,
  HeartHandshake,
  Building2,
  Leaf,
  Activity,
  Award,
  Clock,
} from 'lucide-react';

interface WhyChooseProps {
  locale: AppLocale;
  section?: HomepageSection;
}

interface PillarItem {
  title: string;
  desc: string;
  icon?: string;
}

const PILLAR_ICON_MAP = {
  ShieldCheck,
  Users,
  HeartHandshake,
  Building2,
  Leaf,
  Activity,
  Award,
  Clock,
} as const;

const FALLBACK_ICONS = [ShieldCheck, Users, HeartHandshake, Building2, Leaf, Activity, Award, Clock];

export default function WhyChooseSection({ section }: WhyChooseProps) {
  if (!section || !section.is_visible) {
    return null;
  }

  const badge = section.subtitle;
  const heading = section.title;
  const rawPillars: PillarItem[] = Array.isArray(section.content)
    ? section.content
        .filter(
          (item: unknown): item is PillarItem =>
            Boolean(item) &&
            typeof item === 'object' &&
            (Boolean((item as PillarItem).title) || Boolean((item as PillarItem).desc))
        )
        .slice(0, 8)
    : [];

  const getPillarIcon = (iconName?: string, idx: number = 0) => {
    const cls = 'w-5 h-5 text-khair-goldLight';
    if (iconName && iconName in PILLAR_ICON_MAP) {
      const IconComp = PILLAR_ICON_MAP[iconName as keyof typeof PILLAR_ICON_MAP];
      return <IconComp className={cls} strokeWidth={1.6} aria-hidden="true" />;
    }
    const FallbackComp = FALLBACK_ICONS[idx % FALLBACK_ICONS.length];
    return <FallbackComp className={cls} strokeWidth={1.6} aria-hidden="true" />;
  };

  if (rawPillars.length === 0 && !heading) {
    return null;
  }

  return (
    <section className="py-6 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-khair-deepForest rounded-2xl sm:rounded-3xl p-5 sm:p-10 lg:p-14 text-white border border-khair-gold/25">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start lg:items-center">
          {/* Left Title Column */}
          <div
            className={
              rawPillars.length > 0
                ? 'lg:col-span-4 space-y-2.5 sm:space-y-3 border-b lg:border-b-0 lg:border-r rtl:lg:border-r-0 rtl:lg:border-l border-white/15 pb-5 lg:pb-0 lg:pr-8 rtl:lg:pr-0 rtl:lg:pl-8'
                : 'lg:col-span-12 space-y-3'
            }
          >
            {badge && (
              <div className="inline-flex items-center gap-2">
                <span className="w-5 h-[1px] bg-khair-gold" />
                <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-khair-goldLight">
                  {badge}
                </span>
              </div>
            )}
            {heading && (
              <h2 className="font-serif text-[26px] sm:text-4xl font-bold tracking-tight text-white leading-[1.15]">
                {heading}
              </h2>
            )}
            {section.description && (
              <p className="text-xs sm:text-sm text-khair-warmIvory/75 leading-relaxed">
                {section.description}
              </p>
            )}
          </div>

          {/* Right Pillars Grid — crisp 2x2 on phones, 4-col on desktop */}
          {rawPillars.length > 0 && (
            <div className="lg:col-span-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-7">
                {rawPillars.map((pillar, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-start space-y-2.5 sm:space-y-3 p-3.5 sm:p-0 rounded-xl sm:rounded-none bg-white/[0.04] sm:bg-transparent border border-white/[0.08] sm:border-0"
                  >
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/[0.08] border border-white/10 flex items-center justify-center flex-shrink-0">
                      {getPillarIcon(pillar.icon, idx)}
                    </div>
                    <div className="space-y-1 sm:space-y-1.5">
                      <h4 className="font-serif text-[16px] sm:text-lg font-bold text-white leading-snug">
                        {pillar.title}
                      </h4>
                      <p className="text-[11.5px] sm:text-xs text-khair-warmIvory/75 leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
