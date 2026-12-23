'use client';

import { useState, useEffect, useRef } from 'react';
import { AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { SiteSettings } from '@/types';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';
import { X, Phone, ArrowUpRight } from 'lucide-react';

interface FloatingWhatsAppProps {
  locale: AppLocale;
  settings?: SiteSettings | null;
}

export default function FloatingWhatsApp({ locale, settings }: FloatingWhatsAppProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const t = getUITranslations(locale);

  const phonePrimary = settings?.phone_primary || '+91 89215 46584';
  const cleanPhone = phonePrimary.replace(/\s+/g, '');
  const whatsappNumber = settings?.whatsapp_number || '+91 89215 46584';
  const cleanWhatsApp = whatsappNumber.replace(/[^0-9]/g, '');

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    if (open) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('keydown', handleKey);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const buildWaUrl = (msg: string) =>
    `https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(msg)}`;

  const quickTopics = [
    { label: t.waTopicInternational, message: t.waIntlPrefillMessage },
    { label: t.waTopicRoomsAirport, message: t.waRoomsPrefillMessage },
    { label: t.waTopicConsultation, message: t.waConsultPrefillMessage },
  ];

  return (
    <div
      ref={containerRef}
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 rtl:right-auto rtl:left-4 rtl:sm:left-6 z-50 flex flex-col items-end rtl:items-start gap-3"
    >
      {/* Minimal Enquiry Popover */}
      {open && (
        <div
          role="dialog"
          aria-label={t.liveWhatsappHeading}
          className="w-[calc(100vw-2rem)] max-w-[320px] rounded-2xl bg-white border border-khair-softBeige shadow-xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-khair-deepForest text-white px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center flex-shrink-0">
                <WhatsAppIcon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="font-serif text-sm font-bold leading-tight truncate">
                  {settings?.site_name || t.brandNameFallback}
                </p>
                <p dir="ltr" className="text-[11px] text-khair-warmIvory/75 leading-tight mt-0.5">
                  {whatsappNumber}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.closeWhatsappBox}
              className="p-1 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 space-y-3 bg-[#FAF7EF]/50">
            <p className="text-xs text-khair-charcoal/80 leading-relaxed">
              {t.waFloatingGreeting}
            </p>

            <div className="divide-y divide-khair-softBeige/80 rounded-xl bg-white border border-khair-softBeige overflow-hidden">
              {quickTopics.map((topic, idx) => (
                <a
                  key={idx}
                  href={buildWaUrl(topic.message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-medium text-khair-deepForest hover:bg-[#FAF7EF] transition-colors"
                >
                  <span>{topic.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-khair-goldDark flex-shrink-0 rtl:-scale-x-100" />
                </a>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <a
                href={buildWaUrl(t.waConsultPrefillMessage)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-full bg-khair-deepForest hover:bg-khair-darkGreen text-white text-xs font-semibold transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366] flex-shrink-0" />
                <span>{t.chatOnWhatsApp}</span>
              </a>

              <a
                href={`tel:${cleanPhone}`}
                aria-label={t.callUs}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white hover:bg-khair-warmIvory border border-khair-softBeige text-khair-deepForest transition-colors flex-shrink-0"
              >
                <Phone className="w-4 h-4 text-khair-goldDark" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Clean Minimal Floating WhatsApp Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={t.liveWhatsappFloatingLabel}
        className="inline-flex items-center gap-2.5 p-1 sm:p-1.5 sm:pl-2 sm:pr-4 rtl:sm:pl-4 rtl:sm:pr-2 rounded-full bg-white hover:bg-[#FAF7EF] text-khair-deepForest shadow-[0_8px_24px_-4px_rgba(7,61,44,0.22)] border border-khair-softBeige hover:border-khair-gold/60 transition-all active:scale-95 cursor-pointer"
      >
        <span className="flex items-center justify-center w-10 h-10 rounded-full bg-[#25D366] text-white flex-shrink-0">
          <WhatsAppIcon className="w-5 h-5" />
        </span>
        <span className="hidden sm:inline text-xs font-semibold text-khair-deepForest whitespace-nowrap">
          {t.liveWhatsappFloatingLabel}
        </span>
      </button>
    </div>
  );
}
