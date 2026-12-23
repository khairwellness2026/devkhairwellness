'use client';

import { usePathname, useRouter } from 'next/navigation';
import { LOCALES, LOCALE_LABELS, AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { Globe } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export default function LanguageSwitcher({ currentLocale }: { currentLocale: AppLocale }) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const t = getUITranslations(currentLocale);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const switchLocale = (newLocale: AppLocale) => {
    setIsOpen(false);
    if (newLocale === currentLocale) return;

    const search = typeof window !== 'undefined' ? window.location.search : '';
    const hash = typeof window !== 'undefined' ? window.location.hash : '';

    // Replace the first locale segment in pathname while preserving ?query and #hash
    const segments = pathname.split('/');
    let nextPath: string;
    if (segments.length > 1 && LOCALES.includes(segments[1] as AppLocale)) {
      segments[1] = newLocale;
      nextPath = segments.join('/') || `/${newLocale}`;
    } else {
      nextPath = `/${newLocale}${pathname === '/' ? '' : pathname}`;
    }

    router.push(`${nextPath}${search}${hash}`);
  };

  return (
    <div className="relative inline-block text-left rtl:text-right" ref={menuRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium text-khair-deepForest bg-khair-warmIvory/80 hover:bg-khair-warmIvory border border-khair-gold/40 rounded-full transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-khair-gold cursor-pointer"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={t.selectLanguage}
      >
        <Globe className="w-3.5 h-3.5 text-khair-goldDark" aria-hidden="true" />
        <span>{LOCALE_LABELS[currentLocale]?.nativeName || currentLocale.toUpperCase()}</span>
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label={t.selectLanguage}
          className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-36 bg-white border border-khair-softBeige rounded-xl shadow-lg py-1.5 z-50"
        >
          {LOCALES.map((loc) => (
            <button
              key={loc}
              type="button"
              role="menuitem"
              aria-current={loc === currentLocale ? 'true' : undefined}
              onClick={() => switchLocale(loc)}
              className={`w-full text-left rtl:text-right px-4 py-2 text-xs flex items-center justify-between hover:bg-khair-warmIvory transition-colors cursor-pointer ${
                loc === currentLocale
                  ? 'font-bold text-khair-deepForest bg-khair-warmIvory/50'
                  : 'text-khair-charcoal'
              }`}
            >
              <span>{LOCALE_LABELS[loc].nativeName}</span>
              <span className="text-[10px] text-gray-400 uppercase">{loc}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
