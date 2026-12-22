'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, Compass } from 'lucide-react';
import { AppLocale, DEFAULT_LOCALE, getLocaleDir, isValidLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';

interface NotFoundViewProps {
  locale?: AppLocale;
  compact?: boolean;
}

export default function NotFoundView({ locale, compact = false }: NotFoundViewProps) {
  const pathname = usePathname() || '';
  const seg = pathname.split('/')[1] || '';
  const resolvedLocale: AppLocale =
    locale || (isValidLocale(seg) ? seg : DEFAULT_LOCALE);
  const dir = getLocaleDir(resolvedLocale);
  const t = getUITranslations(resolvedLocale);

  return (
    <div
      lang={resolvedLocale}
      dir={dir}
      className={`${compact ? 'min-h-[65vh]' : 'min-h-screen'} flex items-center justify-center bg-khair-warmIvory/60 px-4 py-16`}
    >
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 border border-khair-softBeige shadow-xl text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-khair-warmIvory border border-khair-gold/40 text-khair-deepForest flex items-center justify-center mx-auto">
          <Compass className="w-7 h-7 text-khair-goldDark" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold tracking-[0.2em] uppercase text-khair-botanical">
            {t.error404Badge}
          </p>
          <h1 className="font-serif text-3xl font-bold text-khair-deepForest">
            {t.pageNotFoundTitle}
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            {t.pageNotFoundDesc}
          </p>
        </div>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={`/${resolvedLocale}`}
            className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-full shadow-md transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
            <span>{t.backToHome}</span>
          </Link>
          <Link
            href={`/${resolvedLocale}/contact`}
            className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-full border border-khair-gold/40 transition-colors"
          >
            <span>{t.contact}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
