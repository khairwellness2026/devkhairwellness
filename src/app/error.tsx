'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { AppLocale, DEFAULT_LOCALE, getLocaleDir, isValidLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname() || '';
  const seg = pathname.split('/')[1] || '';
  const locale: AppLocale = isValidLocale(seg) ? seg : DEFAULT_LOCALE;
  const dir = getLocaleDir(locale);
  const t = getUITranslations(locale);

  useEffect(() => {
    console.error('Application error boundary caught:', error);
  }, [error]);

  return (
    <div
      lang={locale}
      dir={dir}
      className="min-h-screen flex items-center justify-center bg-khair-warmIvory/60 px-4 py-16"
    >
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 border border-khair-softBeige shadow-xl text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h1 className="font-serif text-2xl font-bold text-khair-deepForest">
            {t.errorBoundaryTitle}
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            {t.errorBoundaryDesc}
          </p>
        </div>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-full shadow-md transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.tryAgain}</span>
          </button>
          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-full border border-khair-gold/40 transition-colors"
          >
            <span>{t.backToHome}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
