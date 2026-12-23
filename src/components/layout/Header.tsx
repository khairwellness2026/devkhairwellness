'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import { AppLocale } from '@/lib/i18n/config';
import { getUITranslations } from '@/lib/i18n/translations';
import { localizeHref } from '@/lib/security/rateLimit';
import LanguageSwitcher from './LanguageSwitcher';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';
import { Phone, ChevronDown, Menu, X, ArrowUpRight } from 'lucide-react';
import { Department, NavigationItem, SiteSettings } from '@/types';

interface HeaderProps {
  locale: AppLocale;
  departments: Department[];
  settings?: SiteSettings | null;
  navigation?: NavigationItem[];
}

function isDepartmentsPath(path: string): boolean {
  const clean = path.trim().replace(/\/+$/, '') || '/';
  return clean === '/departments' || /^\/(en|hi|ar)\/departments$/.test(clean);
}

export default function Header({ locale, departments, settings, navigation = [] }: HeaderProps) {
  const pathname = usePathname() || `/${locale}`;
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileDeptOpen, setMobileDeptOpen] = useState(false);
  const [deptDropdownOpen, setDeptDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const openedByHoverRef = useRef(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const t = getUITranslations(locale);

  const phonePrimary = settings?.phone_primary || '+91 89215 46584';
  const cleanPhone = phonePrimary.replace(/\s+/g, '');
  const whatsappNumber = settings?.whatsapp_number || '+91 89215 46584';
  const cleanWhatsApp = whatsappNumber.replace(/[^0-9]/g, '');
  const siteName = settings?.site_name || t.brandNameFallback;

  const isActivePath = (rawPath: string) => {
    const localized = localizeHref(rawPath, locale, '/').split('#')[0].split('?')[0].replace(/\/+$/, '') || `/${locale}`;
    const current = pathname.replace(/\/+$/, '') || `/${locale}`;
    if (localized === `/${locale}`) return current === `/${locale}`;
    return current === localized || current.startsWith(`${localized}/`);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems: Array<{ id: string; path: string; label: string }> =
    navigation.length > 0
      ? [...navigation]
          .filter((item) => item.is_published !== false)
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
          .map((item) => ({ id: item.id, path: item.path, label: item.label }))
      : [
          { id: 'home', path: '/', label: t.home },
          { id: 'departments', path: '/departments', label: t.departments },
          { id: 'doctors', path: '/doctors', label: t.doctors },
          { id: 'gallery', path: '/gallery', label: t.gallery },
          { id: 'about', path: '/about', label: t.aboutUs },
          { id: 'contact', path: '/contact', label: t.contact },
        ];

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDeptDropdownOpen(false);
        openedByHoverRef.current = false;
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setDeptDropdownOpen(false);
        openedByHoverRef.current = false;
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      clearCloseTimer();
    };
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  const handleDeptMouseEnter = () => {
    clearCloseTimer();
    if (!deptDropdownOpen) {
      openedByHoverRef.current = true;
      setDeptDropdownOpen(true);
    }
  };

  const handleDeptMouseLeave = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setDeptDropdownOpen(false);
      openedByHoverRef.current = false;
    }, 120);
  };

  const handleDeptButtonClick = () => {
    clearCloseTimer();
    // If hover just opened the dropdown, pin it open instead of immediately collapsing
    if (deptDropdownOpen && openedByHoverRef.current) {
      openedByHoverRef.current = false;
      return;
    }
    openedByHoverRef.current = false;
    setDeptDropdownOpen((prev) => !prev);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setMobileDeptOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-khair-softBeige shadow-[0_6px_24px_-12px_rgba(7,61,44,0.12)]'
          : 'bg-white/90 backdrop-blur-sm border-b border-khair-softBeige/60'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[62px] sm:h-20">
          {/* Logo & Brand Identity */}
          <Link
            href={`/${locale}`}
            className="flex items-center gap-1.5 sm:gap-2.5 group min-w-0"
          >
            {settings?.emblem_url && (
              <div className="relative w-9 h-9 sm:w-11 sm:h-11 md:w-12 md:h-12 flex-shrink-0">
                <img
                  src={settings.emblem_url}
                  alt={t.brandEmblemAlt}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                />
              </div>
            )}
            {settings?.logo_url ? (
              <div className="relative h-8 sm:h-10 md:h-12 flex items-center flex-shrink-0">
                <img
                  src={settings.logo_url}
                  alt={siteName}
                  className="h-full w-auto object-contain"
                />
              </div>
            ) : (
              <div className="flex flex-col justify-center">
                <span className="font-serif text-lg sm:text-2xl font-bold tracking-tight text-khair-deepForest leading-none">
                  {siteName}
                </span>
                <span className="text-[9px] sm:text-xs text-khair-goldDark font-medium tracking-wider uppercase mt-0.5 sm:mt-1">
                  {settings?.tagline || t.brandTaglineFallback}
                </span>
              </div>
            )}
          </Link>

          {/* Desktop Navigation Links (>= lg) */}
          <nav className="hidden lg:flex items-center gap-7 text-[13.5px] font-medium text-khair-charcoal/85">
            {navItems.map((item) => {
              const active = isActivePath(item.path);
              if (isDepartmentsPath(item.path)) {
                return (
                  <div
                    key={item.id}
                    ref={dropdownRef}
                    className="relative"
                    onMouseEnter={handleDeptMouseEnter}
                    onMouseLeave={handleDeptMouseLeave}
                  >
                    <button
                      type="button"
                      aria-expanded={deptDropdownOpen}
                      aria-haspopup="menu"
                      onClick={handleDeptButtonClick}
                      className={`relative flex items-center gap-1 py-2 transition-colors rounded-md cursor-pointer ${
                        active ? 'text-khair-deepForest font-semibold' : 'hover:text-khair-deepForest'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${
                          deptDropdownOpen ? 'rotate-180 text-khair-botanical' : ''
                        }`}
                      />
                      {active && (
                        <span className="absolute bottom-0 inset-x-0 h-[2px] bg-khair-gold rounded-full" />
                      )}
                    </button>

                    {deptDropdownOpen && (
                      <div
                        role="menu"
                        className="absolute top-full left-0 rtl:left-auto rtl:right-0 pt-1 z-50"
                      >
                        <div className="w-64 bg-white border border-khair-softBeige rounded-2xl shadow-xl py-2">
                          <div className="px-4 py-2 border-b border-khair-softBeige/40">
                            <span className="text-[10px] font-semibold tracking-wider uppercase text-khair-goldDark">
                              {t.ourDepartments}
                            </span>
                          </div>
                          {departments.length > 0 ? (
                            departments.map((dept) => (
                              <Link
                                key={dept.id}
                                role="menuitem"
                                href={`/${locale}/departments/${dept.slug}`}
                                onClick={() => {
                                  setDeptDropdownOpen(false);
                                  openedByHoverRef.current = false;
                                }}
                                className="block px-4 py-2.5 text-xs text-khair-charcoal hover:bg-khair-warmIvory hover:text-khair-deepForest transition-colors"
                              >
                                {dept.name}
                              </Link>
                            ))
                          ) : (
                            <Link
                              role="menuitem"
                              href={`/${locale}/departments`}
                              onClick={() => {
                                setDeptDropdownOpen(false);
                                openedByHoverRef.current = false;
                              }}
                              className="block px-4 py-2 text-xs text-gray-500"
                            >
                              {t.viewAllDepartments}
                            </Link>
                          )}
                          <div className="pt-2 mt-1 border-t border-khair-softBeige/40 px-4 pb-1">
                            <Link
                              role="menuitem"
                              href={`/${locale}/departments`}
                              onClick={() => {
                                setDeptDropdownOpen(false);
                                openedByHoverRef.current = false;
                              }}
                              className="text-xs font-semibold text-khair-botanical hover:underline flex items-center justify-between"
                            >
                              <span>{t.viewAllDepartments}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.id}
                  href={localizeHref(item.path, locale, '/')}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-2 transition-colors ${
                    active
                      ? 'text-khair-deepForest font-semibold'
                      : 'hover:text-khair-deepForest'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="absolute bottom-0 inset-x-0 h-[2px] bg-khair-gold rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Cluster + Tablet/Mobile Hamburger (< lg) */}
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher currentLocale={locale} />

            <a
              href={`tel:${cleanPhone}`}
              className="hidden xl:inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory rounded-full border border-khair-gold/30 hover:border-khair-gold transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-khair-goldDark" />
              <span dir="ltr">{phonePrimary}</span>
            </a>

            <Link
              href={`/${locale}/contact#book-appointment`}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold tracking-wide text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-full shadow-sm hover:shadow-md transition-all"
            >
              <span>{t.bookAppointment}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-khair-goldLight rtl:-scale-x-100" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 text-khair-deepForest hover:bg-khair-warmIvory rounded-lg transition-colors cursor-pointer"
              aria-label={t.toggleNavMenu}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer (< lg) */}
      {mobileMenuOpen && (
        <>
          <div
            onClick={closeMobileMenu}
            aria-hidden="true"
            className="lg:hidden fixed inset-x-0 top-[62px] sm:top-20 bottom-0 bg-khair-deepForest/25 backdrop-blur-[2px] z-30"
          />
          <div className="lg:hidden relative z-40 bg-white border-b border-khair-softBeige px-4 pt-3 pb-6 shadow-xl max-h-[calc(100vh-4rem)] overflow-y-auto">
            <nav className="flex flex-col gap-1 text-[14px] font-medium text-khair-charcoal">
              {navItems.map((item) => {
                const active = isActivePath(item.path);
                if (isDepartmentsPath(item.path)) {
                  return (
                    <div key={item.id} className="rounded-xl overflow-hidden">
                      <button
                        type="button"
                        aria-expanded={mobileDeptOpen}
                        onClick={() => setMobileDeptOpen((prev) => !prev)}
                        className={`w-full px-3 py-3 rounded-xl flex items-center justify-between text-left rtl:text-right transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#FAF7EF] text-khair-deepForest font-semibold'
                            : 'hover:bg-[#FAF7EF]/70 hover:text-khair-deepForest'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          {active && <span className="w-1.5 h-1.5 rounded-full bg-khair-gold" />}
                          <span>{item.label}</span>
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-khair-goldDark transition-transform duration-200 ${
                            mobileDeptOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {mobileDeptOpen && (
                        <div className="mt-1 mb-2 ps-4 pe-2 space-y-1 border-s-2 border-khair-gold/40 ms-3">
                          {departments.map((dept) => (
                            <Link
                              key={dept.id}
                              href={`/${locale}/departments/${dept.slug}`}
                              onClick={closeMobileMenu}
                              className="block py-2 px-2.5 rounded-lg text-xs text-khair-charcoal/85 hover:bg-[#FAF7EF] hover:text-khair-deepForest transition-colors"
                            >
                              {dept.name}
                            </Link>
                          ))}
                          <Link
                            href={`/${locale}/departments`}
                            onClick={closeMobileMenu}
                            className="inline-flex items-center gap-1 py-1.5 px-2.5 text-xs font-semibold text-khair-botanical hover:underline"
                          >
                            <span>{t.viewAllDepartments}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.id}
                    href={localizeHref(item.path, locale, '/')}
                    onClick={closeMobileMenu}
                    className={`px-3 py-3 rounded-xl flex items-center gap-2 transition-colors ${
                      active
                        ? 'bg-[#FAF7EF] text-khair-deepForest font-semibold'
                        : 'hover:bg-[#FAF7EF]/70 hover:text-khair-deepForest'
                    }`}
                  >
                    {active && <span className="w-1.5 h-1.5 rounded-full bg-khair-gold" />}
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <div className="pt-4 mt-2 border-t border-khair-softBeige grid grid-cols-1 gap-2.5">
                <Link
                  href={`/${locale}/contact#book-appointment`}
                  onClick={closeMobileMenu}
                  className="flex items-center justify-center gap-2 py-3.5 text-xs font-semibold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-full shadow-sm"
                >
                  <span>{t.bookAppointment}</span>
                  <ArrowUpRight className="w-4 h-4 text-khair-goldLight rtl:-scale-x-100" />
                </Link>
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={`tel:${cleanPhone}`}
                    className="flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold text-khair-deepForest bg-[#FAF7EF] rounded-full border border-khair-softBeige"
                  >
                    <Phone className="w-3.5 h-3.5 text-khair-goldDark" />
                    <span dir="ltr">{phonePrimary}</span>
                  </a>
                  <a
                    href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(t.waConsultPrefillMessage)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold text-khair-deepForest bg-[#FAF7EF] rounded-full border border-khair-softBeige"
                  >
                    <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                    <span>{t.liveWhatsappHeading}</span>
                  </a>
                </div>
              </div>
            </nav>
          </div>
        </>
      )}
    </header>
  );
}
