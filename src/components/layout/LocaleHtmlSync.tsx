'use client';

import { useEffect } from 'react';
import { AppLocale } from '@/lib/i18n/config';

export default function LocaleHtmlSync({
  locale,
  dir,
}: {
  locale: AppLocale;
  dir: 'ltr' | 'rtl';
}) {
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  return null;
}
