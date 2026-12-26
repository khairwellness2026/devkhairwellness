'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { localizeHref, sanitizeHttpUrl } from '@/lib/security/rateLimit';
import { LOCATION_PAGES, LOCATION_SLUGS, getLocationsHubCopy } from '@/lib/seo/locations';
import { Department, NavigationItem, SiteSettings, SocialLink } from '@/types';
import { Phone, Mail, MapPin, ChevronDown, Globe } from 'lucide-react';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';

interface FooterProps {
  locale: AppLocale;
  departments: Department[];
  settings?: SiteSettings | null;
  socialLinks?: SocialLink[];
  navigation?: NavigationItem[];
}

function getSocialLabel(platform: string): string {
  switch (platform.toLowerCase()) {
    case 'instagram':
      return 'Instagram';
    case 'facebook':
      return 'Facebook';
    case 'youtube':
      return 'YouTube';
    case 'linkedin':
      return 'LinkedIn';
    case 'x':
      return 'X';
    case 'whatsapp':
      return 'WhatsApp';
    case 'tiktok':
      return 'TikTok';
    default:
      return platform;
  }
}

function SocialPlatformIcon({ platform }: { platform: string }) {
  switch (platform.toLowerCase()) {
    case 'instagram':
      return (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4.98 3.5c0 1.381-1.11 2.5-2.48 2.5s-2.48-1.119-2.48-2.5c0-1.38 1.11-2.5 2.48-2.5s2.48 1.12 2.48 2.5zm.02 4.5h-5v16h5v-16zm7.982 0h-4.968v16h4.969v-8.399c0-4.67 6.029-5.052 6.029 0v8.399h4.988v-10.131c0-7.88-8.922-7.593-11.018-3.714v-2.155z" />
        </svg>
      );
    case 'x':
      return (
        <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'whatsapp':
      return <WhatsAppIcon className="w-4 h-4" />;
    case 'tiktok':
      return (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
        </svg>
      );
    default:
      return <Globe className="w-4 h-4" aria-hidden="true" />;
  }
}

export default function Footer({
  locale,
  departments,
  settings,
  socialLinks = [],
  navigation = [],
}: FooterProps) {
  const t = getUITranslations(locale);
  const locationsHub = getLocationsHubCopy(locale);
  const [openSection, setOpenSection] = useState<string | null>(null);

  const toggleSection = (key: string) => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  const siteName = settings?.site_name || t.brandNameFallback;
  const phonePrimary = settings?.phone_primary || '+91 89215 46584';
  const phoneSecondary = settings?.phone_secondary?.trim() || '';
  const email = settings?.email || 'info@khairhealthcare.in';
  const address = settings?.address_line || t.defaultAddress;
  const footerText = settings?.footer_text || t.footerCopyrightFallback;

  const activeSocials = [...socialLinks]
    .filter((s) => s.is_active !== false)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((s) => ({
      ...s,
      safeUrl: sanitizeHttpUrl(s.url, ''),
    }))
    .filter((s) => Boolean(s.safeUrl));

  const quickLinks: Array<{ id: string; path: string; label: string }> =
    navigation.length > 0
      ? [...navigation]
          .filter((item) => item.is_published !== false)
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
          .map((item) => ({ id: item.id, path: item.path, label: item.label }))
      : [
          { id: 'home', path: '/', label: t.home },
          { id: 'about', path: '/about', label: t.aboutUs },
          { id: 'departments', path: '/departments', label: t.departments },
          { id: 'doctors', path: '/doctors', label: t.doctors },
          { id: 'gallery', path: '/gallery', label: t.gallery },
          { id: 'contact', path: '/contact', label: t.contact },
        ];

  return (
    <footer className="bg-khair-deepForest text-white pt-10 sm:pt-16 pb-24 sm:pb-8 border-t border-khair-gold/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 pb-8 sm:pb-12 border-b border-white/10">
          {/* Brand Col */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 sm:gap-2.5">
              {settings?.emblem_url && (
                <div className="relative w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 flex-shrink-0">
                  <img
                    src={settings.emblem_url}
                    alt={t.brandEmblemAlt}
                    className="w-full h-full object-contain brightness-110"
                  />
                </div>
              )}
              {settings?.logo_url ? (
                <div className="relative h-9 sm:h-10 md:h-12 flex items-center flex-shrink-0">
                  <img
                    src={settings.logo_url}
                    alt={siteName}
                    className="h-full w-auto object-contain brightness-0 invert"
                  />
                </div>
              ) : (
                <div className="flex flex-col justify-center">
                  <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-white leading-none">
                    {siteName}
                  </span>
                  <span className="text-[10px] sm:text-xs text-khair-goldLight font-medium tracking-wider uppercase mt-1">
                    {settings?.tagline || t.brandTaglineFallback}
                  </span>
                </div>
              )}
            </div>

            <p className="text-xs text-khair-warmIvory/80 leading-relaxed max-w-sm">
              {settings?.sub_tagline || t.footerSubTaglineFallback}
            </p>

            {activeSocials.length > 0 && (
              <div className="pt-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-khair-goldLight block mb-2">
                  {t.followUs}
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  {activeSocials.map((social) => (
                    <a
                      key={social.id}
                      href={social.safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={getSocialLabel(social.platform)}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-khair-gold hover:text-khair-deepForest flex items-center justify-center transition-colors"
                    >
                      <SocialPlatformIcon platform={social.platform} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Accordion */}
          <div className="sm:hidden space-y-2 border-t border-white/10 pt-4">
            <div className="border-b border-white/10 pb-2">
              <button
                type="button"
                aria-expanded={openSection === 'quickLinks'}
                onClick={() => toggleSection('quickLinks')}
                className="w-full flex items-center justify-between py-2 text-left rtl:text-right font-serif text-base font-semibold text-khair-goldLight cursor-pointer"
              >
                <span>{t.quickLinks}</span>
                <ChevronDown
                  className={`w-4 h-4 text-khair-gold transition-transform duration-300 ${
                    openSection === 'quickLinks' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openSection === 'quickLinks' && (
                <ul className="py-2 space-y-2 text-xs text-khair-warmIvory/80 pl-2 rtl:pl-0 rtl:pr-2">
                  {quickLinks.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={localizeHref(item.path, locale, '/')}
                        className="hover:text-khair-gold transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-b border-white/10 pb-2">
              <button
                type="button"
                aria-expanded={openSection === 'departments'}
                onClick={() => toggleSection('departments')}
                className="w-full flex items-center justify-between py-2 text-left rtl:text-right font-serif text-base font-semibold text-khair-goldLight cursor-pointer"
              >
                <span>{t.ourDepartments}</span>
                <ChevronDown
                  className={`w-4 h-4 text-khair-gold transition-transform duration-300 ${
                    openSection === 'departments' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openSection === 'departments' && (
                <ul className="py-2 space-y-2 text-xs text-khair-warmIvory/80 pl-2 rtl:pl-0 rtl:pr-2">
                  {departments.slice(0, 6).map((dept) => (
                    <li key={dept.id}>
                      <Link
                        href={`/${locale}/departments/${dept.slug}`}
                        className="hover:text-khair-gold transition-colors flex items-center gap-1.5"
                      >
                        <span>•</span>
                        <span>{dept.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-b border-white/10 pb-2">
              <button
                type="button"
                aria-expanded={openSection === 'contact'}
                onClick={() => toggleSection('contact')}
                className="w-full flex items-center justify-between py-2 text-left rtl:text-right font-serif text-base font-semibold text-khair-goldLight cursor-pointer"
              >
                <span>{t.getInTouch}</span>
                <ChevronDown
                  className={`w-4 h-4 text-khair-gold transition-transform duration-300 ${
                    openSection === 'contact' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openSection === 'contact' && (
                <div className="py-2 space-y-2.5 text-xs text-khair-warmIvory/90 pl-2 rtl:pl-0 rtl:pr-2">
                  <a
                    href={`tel:${phonePrimary.replace(/\s+/g, '')}`}
                    className="flex items-center gap-2.5 hover:text-khair-gold"
                  >
                    <Phone className="w-3.5 h-3.5 text-khair-gold flex-shrink-0" />
                    <span dir="ltr">{phonePrimary}</span>
                  </a>
                  {phoneSecondary && (
                    <a
                      href={`tel:${phoneSecondary.replace(/\s+/g, '')}`}
                      className="flex items-center gap-2.5 hover:text-khair-gold"
                    >
                      <Phone className="w-3.5 h-3.5 text-khair-gold flex-shrink-0" />
                      <span dir="ltr">{phoneSecondary}</span>
                    </a>
                  )}
                  <a href={`mailto:${email}`} className="flex items-center gap-2.5 hover:text-khair-gold">
                    <Mail className="w-3.5 h-3.5 text-khair-gold flex-shrink-0" />
                    <span>{email}</span>
                  </a>
                  <div className="flex items-start gap-2.5 pt-1">
                    <MapPin className="w-3.5 h-3.5 text-khair-gold flex-shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{address}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Desktop Grid Columns */}
          <div className="hidden sm:block">
            <h4 className="font-serif text-lg font-semibold text-khair-goldLight mb-4">
              {t.quickLinks}
            </h4>
            <ul className="space-y-2.5 text-[13px] text-khair-warmIvory/80">
              {quickLinks.map((item) => (
                <li key={item.id}>
                  <Link
                    href={localizeHref(item.path, locale, '/')}
                    className="hover:text-khair-goldLight transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="hidden sm:block">
            <h4 className="font-serif text-lg font-semibold text-khair-goldLight mb-4">
              {t.ourDepartments}
            </h4>
            <ul className="space-y-2.5 text-[13px] text-khair-warmIvory/80">
              {departments.slice(0, 6).map((dept) => (
                <li key={dept.id}>
                  <Link
                    href={`/${locale}/departments/${dept.slug}`}
                    className="hover:text-khair-goldLight transition-colors flex items-center gap-2"
                  >
                    <span className="w-1 h-1 rounded-full bg-khair-gold/70 flex-shrink-0" />
                    <span>{dept.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="hidden sm:block space-y-3">
            <h4 className="font-serif text-lg font-semibold text-khair-goldLight mb-4">
              {t.getInTouch}
            </h4>
            <div className="space-y-3 text-[13px] text-khair-warmIvory/90">
              <a
                href={`tel:${phonePrimary.replace(/\s+/g, '')}`}
                className="flex items-center gap-3 hover:text-khair-gold transition-colors"
              >
                <Phone className="w-4 h-4 text-khair-gold flex-shrink-0" />
                <span dir="ltr">{phonePrimary}</span>
              </a>
              {phoneSecondary && (
                <a
                  href={`tel:${phoneSecondary.replace(/\s+/g, '')}`}
                  className="flex items-center gap-3 hover:text-khair-gold transition-colors"
                >
                  <Phone className="w-4 h-4 text-khair-gold flex-shrink-0" />
                  <span dir="ltr">{phoneSecondary}</span>
                </a>
              )}
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-3 hover:text-khair-gold transition-colors"
              >
                <Mail className="w-4 h-4 text-khair-gold flex-shrink-0" />
                <span>{email}</span>
              </a>
              <div className="flex items-start gap-3 pt-1">
                <MapPin className="w-4 h-4 text-khair-gold flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">{address}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Regional Service Areas Bar for Local SEO */}
        <div className="py-4 border-b border-white/10 flex flex-wrap items-center justify-center sm:justify-between gap-x-6 gap-y-2 text-[11px] text-khair-warmIvory/75">
          <Link
            href={`/${locale}/locations`}
            className="font-semibold uppercase tracking-wider text-khair-goldLight hover:text-white transition-colors"
          >
            {locationsHub.locationsNavLabel}:
          </Link>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-4 gap-y-1.5">
            {LOCATION_SLUGS.map((slug) => (
              <Link
                key={slug}
                href={`/${locale}/locations/${slug}`}
                className="hover:text-khair-goldLight transition-colors"
              >
                {LOCATION_PAGES[slug].locales[locale].shortName}
              </Link>
            ))}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-khair-warmIvory/60 gap-3 sm:gap-4 text-center sm:text-left rtl:sm:text-right">
          <p>{footerText}</p>
          <div className="flex items-center gap-4 sm:gap-6">
            <Link href={`/${locale}/privacy-policy`} className="hover:text-khair-gold transition-colors">
              {t.privacyPolicy}
            </Link>
            <span>•</span>
            <Link href={`/${locale}/terms-of-service`} className="hover:text-khair-gold transition-colors">
              {t.termsOfService}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
