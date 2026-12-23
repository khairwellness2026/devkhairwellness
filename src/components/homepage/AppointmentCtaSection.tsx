import Link from 'next/link';
import { AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { localizeHref } from '@/lib/security/rateLimit';
import { HomepageSection, SiteSettings } from '@/types';
import { ArrowRight } from 'lucide-react';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';

interface AppointmentCtaProps {
  locale: AppLocale;
  section?: HomepageSection;
  settings?: SiteSettings | null;
}

export default function AppointmentCtaSection({ locale, section, settings }: AppointmentCtaProps) {
  if (section && !section.is_visible) return null;
  const t = getUITranslations(locale);

  const subtitle = section?.subtitle || t.startHealingBadge;
  const title = section?.title || t.consultationCTA;
  const description = section?.description || t.scheduleIntakeDesc;
  const ctaLabel = section?.cta_label || t.bookAppointment;
  const ctaHref = localizeHref(section?.cta_link, locale, '/contact#book-appointment');
  const whatsappLabel = section?.content?.whatsapp_label || t.chatOnWhatsApp;

  const whatsappNumber = settings?.whatsapp_number || '+91 89215 46584';
  const cleanWhatsApp = whatsappNumber.replace(/[^0-9]/g, '');

  return (
    <section className="py-10 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-khair-deepForest rounded-2xl sm:rounded-3xl p-6 sm:p-12 lg:p-14 border border-khair-gold/25">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 sm:gap-8">
          <div className="space-y-2.5 sm:space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2">
              <span className="w-5 h-[1px] bg-khair-gold" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-khair-goldLight">
                {subtitle}
              </span>
            </div>
            <h2 className="font-serif text-[26px] sm:text-4xl lg:text-[44px] font-bold tracking-tight text-white leading-[1.15]">
              {title}
            </h2>
            <p className="text-[13px] sm:text-[15px] text-khair-warmIvory/80 leading-relaxed">
              {description}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 flex-shrink-0 w-full lg:w-auto">
            <Link
              href={ctaHref}
              className="group inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-white rounded-full transition-colors active:scale-[0.98]"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="w-4 h-4 text-khair-goldDark group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 rtl:rotate-180 transition-transform" />
            </Link>

            <a
              href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(t.waConsultPrefillMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/25 rounded-full transition-colors active:scale-[0.98]"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
              <span>{whatsappLabel}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
