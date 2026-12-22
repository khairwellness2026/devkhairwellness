'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { HomepageSection, Locale } from '@/types';
import {
  Save,
  Globe,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ShieldCheck,
  Users,
  HeartHandshake,
  Building2,
  Leaf,
  Activity,
  Award,
  Clock,
  Plane,
  BedDouble,
  Car,
  ArrowUpDown,
} from 'lucide-react';
import ImageDropzone from '@/components/admin/ImageDropzone';

interface Props {
  initialByLocale: Record<Locale, Record<string, HomepageSection>>;
}

type PillarIconName =
  | 'ShieldCheck'
  | 'Users'
  | 'HeartHandshake'
  | 'Building2'
  | 'Leaf'
  | 'Activity'
  | 'Award'
  | 'Clock';

interface PillarItem {
  title: string;
  desc: string;
  icon: PillarIconName;
}

interface HighlightCard {
  key: 'airport' | 'rooms' | 'travel';
  title: string;
  desc: string;
}

const PILLAR_ICONS: Array<{ value: PillarIconName; label: string }> = [
  { value: 'ShieldCheck', label: 'Shield Check (Integrated Care)' },
  { value: 'Users', label: 'Users (Expert Team)' },
  { value: 'HeartHandshake', label: 'Heart Handshake (Personalized Care)' },
  { value: 'Building2', label: 'Building (Healing Environment)' },
  { value: 'Leaf', label: 'Leaf (Ayurveda & Nature)' },
  { value: 'Activity', label: 'Activity (Rehabilitation)' },
  { value: 'Award', label: 'Award (Clinical Excellence)' },
  { value: 'Clock', label: 'Clock (Dedicated Time & Care)' },
];

const VALID_PILLAR_ICON_SET = new Set<string>(PILLAR_ICONS.map((i) => i.value));

function renderPillarIcon(icon: PillarIconName) {
  const cls = 'w-4 h-4 text-khair-botanical';
  switch (icon) {
    case 'Users':
      return <Users className={cls} />;
    case 'HeartHandshake':
      return <HeartHandshake className={cls} />;
    case 'Building2':
      return <Building2 className={cls} />;
    case 'Leaf':
      return <Leaf className={cls} />;
    case 'Activity':
      return <Activity className={cls} />;
    case 'Award':
      return <Award className={cls} />;
    case 'Clock':
      return <Clock className={cls} />;
    case 'ShieldCheck':
    default:
      return <ShieldCheck className={cls} />;
  }
}

const HIGHLIGHT_SLOTS: Array<{
  key: 'airport' | 'rooms' | 'travel';
  label: string;
  icon: 'airport' | 'rooms' | 'travel';
}> = [
  { key: 'airport', label: 'Card 1 — Airport Proximity (airport)', icon: 'airport' },
  { key: 'rooms', label: 'Card 2 — Inpatient Rooms (rooms)', icon: 'rooms' },
  { key: 'travel', label: 'Card 3 — Travel Convenience (travel)', icon: 'travel' },
];

function renderHighlightIcon(key: 'airport' | 'rooms' | 'travel') {
  const cls = 'w-4 h-4 text-khair-botanical';
  if (key === 'airport') return <Plane className={cls} />;
  if (key === 'rooms') return <BedDouble className={cls} />;
  return <Car className={cls} />;
}

interface SectionConfig {
  key: string;
  label: string;
  defaultOrder: number;
  hasImages: boolean;
  hasCta: boolean;
  ctaLabelTitle?: string;
  ctaLinkTitle?: string;
}

const EDITABLE_SECTIONS: SectionConfig[] = [
  {
    key: 'hero',
    label: 'Hero Banner & Headline',
    defaultOrder: 1,
    hasImages: true,
    hasCta: true,
    ctaLabelTitle: 'Primary CTA Label',
    ctaLinkTitle: 'Primary CTA Link (locale auto-prefixed)',
  },
  {
    key: 'international_care',
    label: 'International Patients & Comfort',
    defaultOrder: 2,
    hasImages: false,
    hasCta: true,
    ctaLabelTitle: 'WhatsApp Button Label',
    ctaLinkTitle: 'Secondary "Plan Your Visit" Link (locale auto-prefixed)',
  },
  {
    key: 'departments',
    label: 'Clinical Departments Header',
    defaultOrder: 3,
    hasImages: false,
    hasCta: true,
    ctaLabelTitle: 'CTA Button Label',
    ctaLinkTitle: 'CTA Link (locale auto-prefixed)',
  },
  {
    key: 'why_choose',
    label: 'Why Choose KHAIR',
    defaultOrder: 4,
    hasImages: false,
    hasCta: false,
  },
  {
    key: 'doctors',
    label: 'Medical Experts Section',
    defaultOrder: 5,
    hasImages: false,
    hasCta: true,
    ctaLabelTitle: 'CTA Button Label',
    ctaLinkTitle: 'CTA Link (locale auto-prefixed)',
  },
  {
    key: 'gallery_preview',
    label: 'Gallery Preview Section',
    defaultOrder: 6,
    hasImages: false,
    hasCta: true,
    ctaLabelTitle: 'CTA Button Label',
    ctaLinkTitle: 'CTA Link (locale auto-prefixed)',
  },
  {
    key: 'appointment_cta',
    label: 'Bottom Consultation CTA Banner',
    defaultOrder: 7,
    hasImages: false,
    hasCta: true,
    ctaLabelTitle: 'Primary CTA Label',
    ctaLinkTitle: 'Primary CTA Link (locale auto-prefixed)',
  },
];

function getDefaultSortOrder(sectionKey: string): number {
  return EDITABLE_SECTIONS.find((s) => s.key === sectionKey)?.defaultOrder ?? 10;
}

function normalizeHighlights(rawContent: any): HighlightCard[] {
  const arr = Array.isArray(rawContent?.highlights) ? rawContent.highlights : [];
  return HIGHLIGHT_SLOTS.map((slot, idx) => {
    const match =
      arr.find((h: any) => h && typeof h === 'object' && h.key === slot.key) || arr[idx];
    return {
      key: slot.key,
      title: typeof match?.title === 'string' ? match.title : '',
      desc: typeof match?.desc === 'string' ? match.desc : '',
    };
  });
}

function normalizeServices(rawContent: any): string[] {
  if (!Array.isArray(rawContent?.services)) return [];
  return rawContent.services
    .slice(0, 4)
    .map((item: unknown) => (typeof item === 'string' ? item : ''));
}

function normalizePillars(rawContent: any): PillarItem[] {
  if (!Array.isArray(rawContent)) return [];
  return rawContent.slice(0, 8).map((item: any) => {
    const rawIcon = typeof item?.icon === 'string' ? item.icon : 'ShieldCheck';
    return {
      title: typeof item?.title === 'string' ? item.title : '',
      desc: typeof item?.desc === 'string' ? item.desc : '',
      icon: (VALID_PILLAR_ICON_SET.has(rawIcon) ? rawIcon : 'ShieldCheck') as PillarIconName,
    };
  });
}

function normalizeContentForSection(sectionKey: string, rawContent: any): any {
  switch (sectionKey) {
    case 'hero':
      return {
        secondary_cta_label:
          typeof rawContent?.secondary_cta_label === 'string'
            ? rawContent.secondary_cta_label
            : '',
        secondary_cta_link:
          typeof rawContent?.secondary_cta_link === 'string'
            ? rawContent.secondary_cta_link
            : '',
      };
    case 'international_care':
      return {
        highlights: normalizeHighlights(rawContent),
        services: normalizeServices(rawContent),
      };
    case 'why_choose':
      return normalizePillars(rawContent);
    case 'appointment_cta':
      return {
        whatsapp_label:
          typeof rawContent?.whatsapp_label === 'string' ? rawContent.whatsapp_label : '',
      };
    default:
      return {};
  }
}

function getSectionSnapshot(
  store: Record<Locale, Record<string, HomepageSection>>,
  sectionKey: string,
  locale: Locale
) {
  const sharedSource = store[locale]?.[sectionKey] || store.en?.[sectionKey];
  const locSource = store[locale]?.[sectionKey];
  const rawOrder = sharedSource?.sort_order;
  const sortOrder =
    typeof rawOrder === 'number' && Number.isFinite(rawOrder)
      ? rawOrder
      : getDefaultSortOrder(sectionKey);

  return {
    is_visible: sharedSource?.is_visible !== false,
    sort_order: sortOrder,
    image_url: sharedSource?.image_url || '',
    mobile_image_url:
      sharedSource?.mobile_image_url || sharedSource?.metadata?.mobile_image_url || '',
    title: locSource?.title ?? '',
    subtitle: locSource?.subtitle ?? '',
    description: locSource?.description ?? '',
    cta_label: locSource?.cta_label ?? '',
    cta_link: locSource?.cta_link ?? '',
    content: normalizeContentForSection(sectionKey, locSource?.content),
  };
}

function cloneStore(
  store: Record<Locale, Record<string, HomepageSection>>
): Record<Locale, Record<string, HomepageSection>> {
  return JSON.parse(JSON.stringify(store));
}

export default function HomepageCmsClient({ initialByLocale }: Props) {
  const router = useRouter();
  const [byLocale, setByLocale] = useState<Record<Locale, Record<string, HomepageSection>>>(() =>
    cloneStore(initialByLocale)
  );
  const [savedByLocale, setSavedByLocale] = useState<
    Record<Locale, Record<string, HomepageSection>>
  >(() => cloneStore(initialByLocale));
  const [activeLang, setActiveLang] = useState<Locale>('en');
  const [selectedKey, setSelectedKey] = useState<string>('hero');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const current = useMemo(
    () => getSectionSnapshot(byLocale, selectedKey, activeLang),
    [byLocale, selectedKey, activeLang]
  );

  const savedSnapshot = useMemo(
    () => getSectionSnapshot(savedByLocale, selectedKey, activeLang),
    [savedByLocale, selectedKey, activeLang]
  );

  const isDirty = useMemo(
    () => JSON.stringify(current) !== JSON.stringify(savedSnapshot),
    [current, savedSnapshot]
  );

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const sortedSections = useMemo(() => {
    return [...EDITABLE_SECTIONS].sort((a, b) => {
      const orderA =
        byLocale.en?.[a.key]?.sort_order ??
        byLocale[activeLang]?.[a.key]?.sort_order ??
        a.defaultOrder;
      const orderB =
        byLocale.en?.[b.key]?.sort_order ??
        byLocale[activeLang]?.[b.key]?.sort_order ??
        b.defaultOrder;
      if (orderA !== orderB) return orderA - orderB;
      return a.defaultOrder - b.defaultOrder;
    });
  }, [byLocale, activeLang]);

  const confirmDiscardIfDirty = (): boolean => {
    if (!isDirty) return true;
    const confirmed = window.confirm(
      'You have unsaved changes in this section. Discard unsaved changes and switch?'
    );
    if (confirmed) {
      setByLocale(cloneStore(savedByLocale));
      setErrorNotice(null);
    }
    return confirmed;
  };

  const handleSelectSection = (key: string) => {
    if (key === selectedKey) return;
    if (!confirmDiscardIfDirty()) return;
    setSelectedKey(key);
    setSavedNotice(null);
    setErrorNotice(null);
  };

  const handleSelectLang = (loc: Locale) => {
    if (loc === activeLang) return;
    if (!confirmDiscardIfDirty()) return;
    setActiveLang(loc);
    setSavedNotice(null);
    setErrorNotice(null);
  };

  const updateField = (field: string, val: any, sharedAcrossLocales = false) => {
    setByLocale((prev) => {
      const next = { ...prev };
      const localesToUpdate: Locale[] = sharedAcrossLocales ? ['en', 'hi', 'ar'] : [activeLang];
      for (const loc of localesToUpdate) {
        const existing =
          next[loc]?.[selectedKey] ||
          ({
            id: selectedKey,
            section_key: selectedKey,
            is_visible: true,
            sort_order: getDefaultSortOrder(selectedKey),
          } as HomepageSection);
        next[loc] = {
          ...next[loc],
          [selectedKey]: {
            ...existing,
            [field]: val,
          },
        };
      }
      return next;
    });
  };

  const updateContent = (newContent: any) => {
    updateField('content', newContent, false);
  };

  // Hero content updaters
  const heroContent =
    selectedKey === 'hero'
      ? (current.content as { secondary_cta_label: string; secondary_cta_link: string })
      : null;

  // International Care content updaters
  const intlContent =
    selectedKey === 'international_care'
      ? (current.content as { highlights: HighlightCard[]; services: string[] })
      : null;

  const updateHighlight = (index: number, field: 'title' | 'desc', value: string) => {
    if (!intlContent) return;
    const nextHighlights = intlContent.highlights.map((h, idx) =>
      idx === index ? { ...h, [field]: value } : h
    );
    updateContent({ ...intlContent, highlights: nextHighlights });
  };

  const addServicePerk = () => {
    if (!intlContent || intlContent.services.length >= 4) return;
    updateContent({ ...intlContent, services: [...intlContent.services, ''] });
  };

  const updateServicePerk = (index: number, value: string) => {
    if (!intlContent) return;
    const nextServices = intlContent.services.map((s, idx) => (idx === index ? value : s));
    updateContent({ ...intlContent, services: nextServices });
  };

  const removeServicePerk = (index: number) => {
    if (!intlContent) return;
    updateContent({
      ...intlContent,
      services: intlContent.services.filter((_, idx) => idx !== index),
    });
  };

  const moveServicePerk = (index: number, direction: -1 | 1) => {
    if (!intlContent) return;
    const target = index + direction;
    if (target < 0 || target >= intlContent.services.length) return;
    const nextServices = [...intlContent.services];
    [nextServices[index], nextServices[target]] = [nextServices[target], nextServices[index]];
    updateContent({ ...intlContent, services: nextServices });
  };

  // Why Choose pillars updaters
  const pillars = selectedKey === 'why_choose' ? (current.content as PillarItem[]) : null;

  const addPillar = () => {
    if (!pillars || pillars.length >= 8) return;
    updateContent([...pillars, { title: '', desc: '', icon: 'ShieldCheck' as PillarIconName }]);
  };

  const updatePillar = (index: number, field: keyof PillarItem, value: string) => {
    if (!pillars) return;
    const nextPillars = pillars.map((p, idx) =>
      idx === index ? { ...p, [field]: value } : p
    );
    updateContent(nextPillars);
  };

  const removePillar = (index: number) => {
    if (!pillars) return;
    updateContent(pillars.filter((_, idx) => idx !== index));
  };

  const movePillar = (index: number, direction: -1 | 1) => {
    if (!pillars) return;
    const target = index + direction;
    if (target < 0 || target >= pillars.length) return;
    const nextPillars = [...pillars];
    [nextPillars[index], nextPillars[target]] = [nextPillars[target], nextPillars[index]];
    updateContent(nextPillars);
  };

  // Appointment CTA content
  const appointmentContent =
    selectedKey === 'appointment_cta'
      ? (current.content as { whatsapp_label: string })
      : null;

  const currentMeta =
    EDITABLE_SECTIONS.find((s) => s.key === selectedKey) || EDITABLE_SECTIONS[0];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorNotice(null);
    setSavedNotice(null);

    try {
      let cleanedContent: any = {};
      if (selectedKey === 'hero' && heroContent) {
        cleanedContent = {
          secondary_cta_label: heroContent.secondary_cta_label.trim(),
          secondary_cta_link: heroContent.secondary_cta_link.trim(),
        };
      } else if (selectedKey === 'international_care' && intlContent) {
        cleanedContent = {
          highlights: intlContent.highlights.map((h) => ({
            key: h.key,
            title: h.title.trim(),
            desc: h.desc.trim(),
          })),
          services: intlContent.services
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 4),
        };
      } else if (selectedKey === 'why_choose' && pillars) {
        const cleanedPillars = pillars
          .map((p) => ({
            title: p.title.trim(),
            desc: p.desc.trim(),
            icon: p.icon,
          }))
          .filter((p) => p.title.length > 0 || p.desc.length > 0)
          .slice(0, 8);
        if (cleanedPillars.length === 0) {
          throw new Error('Please add at least 1 pillar with a title or description.');
        }
        cleanedContent = cleanedPillars;
      } else if (selectedKey === 'appointment_cta' && appointmentContent) {
        cleanedContent = {
          whatsapp_label: appointmentContent.whatsapp_label.trim(),
        };
      } else {
        cleanedContent = {};
      }

      const sortOrderInt = Number.isFinite(current.sort_order)
        ? Math.max(0, Math.min(999, Math.trunc(current.sort_order)))
        : getDefaultSortOrder(selectedKey);

      const payload: Record<string, unknown> = {
        section_key: selectedKey,
        is_visible: current.is_visible,
        sort_order: sortOrderInt,
        locale: activeLang,
        title: current.title,
        subtitle: current.subtitle,
        description: current.description,
        content: cleanedContent,
      };

      if (currentMeta.hasImages) {
        payload.image_url = current.image_url;
        payload.mobile_image_url = current.mobile_image_url;
      }

      if (currentMeta.hasCta) {
        payload.cta_label = current.cta_label;
        payload.cta_link = current.cta_link;
      } else {
        payload.cta_label = null;
        payload.cta_link = null;
      }

      const res = await fetch('/api/admin/content/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'homepage_section',
          payload,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save section');

      // Sync both live & saved snapshots with cleaned values so dirty badge clears accurately
      const applyCommitted = (prev: Record<Locale, Record<string, HomepageSection>>) => {
        const next = cloneStore(prev);
        for (const loc of ['en', 'hi', 'ar'] as Locale[]) {
          const base =
            next[loc]?.[selectedKey] ||
            ({
              id: selectedKey,
              section_key: selectedKey,
              is_visible: true,
              sort_order: sortOrderInt,
            } as HomepageSection);
          next[loc] = {
            ...next[loc],
            [selectedKey]: {
              ...base,
              is_visible: current.is_visible,
              sort_order: sortOrderInt,
              ...(currentMeta.hasImages
                ? {
                    image_url: current.image_url,
                    mobile_image_url: current.mobile_image_url,
                  }
                : {}),
              ...(loc === activeLang
                ? {
                    title: current.title,
                    subtitle: current.subtitle,
                    description: current.description,
                    cta_label: currentMeta.hasCta ? current.cta_label : '',
                    cta_link: currentMeta.hasCta ? current.cta_link : '',
                    content: cleanedContent,
                  }
                : {}),
            },
          };
        }
        return next;
      };

      setByLocale((prev) => applyCommitted(prev));
      setSavedByLocale((prev) => applyCommitted(prev));

      setSavedNotice(
        `Section "${currentMeta.label}" (${activeLang.toUpperCase()}) saved to Supabase successfully.`
      );
      setTimeout(() => setSavedNotice(null), 5000);
      router.refresh();
    } catch (err: any) {
      setErrorNotice(err.message || 'Failed to save homepage section.');
    } finally {
      setSaving(false);
    }
  };

  const rtlDir = activeLang === 'ar' ? 'rtl' : 'ltr';

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Section Selector — ordered dynamically by sort_order */}
      <div className="bg-white p-4 rounded-3xl border border-gray-200 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between text-[11px] text-gray-500 px-1">
          <span className="font-semibold text-gray-700">
            Homepage Sections (ordered by Display Order)
          </span>
          <span>Click a section to edit its content, visibility, and position</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {sortedSections.map((sec) => {
            const vis = byLocale.en?.[sec.key]?.is_visible !== false;
            const orderVal =
              byLocale.en?.[sec.key]?.sort_order ??
              byLocale[activeLang]?.[sec.key]?.sort_order ??
              sec.defaultOrder;
            return (
              <button
                key={sec.key}
                type="button"
                onClick={() => handleSelectSection(sec.key)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                  selectedKey === sec.key
                    ? 'bg-khair-deepForest text-white shadow-sm'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                    selectedKey === sec.key
                      ? 'bg-white/15 text-khair-goldLight'
                      : 'bg-white text-gray-500'
                  }`}
                >
                  #{orderVal}
                </span>
                <span>{sec.label}</span>
                {!vis && <EyeOff className="w-3 h-3 opacity-70" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Language & Save Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-3xl border border-gray-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Globe className="w-4 h-4 text-khair-goldDark" />
          <span className="text-xs font-bold text-gray-700">Content Language:</span>
          {(['en', 'hi', 'ar'] as Locale[]).map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => handleSelectLang(loc)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeLang === loc
                  ? 'bg-khair-deepForest text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {loc === 'en' ? 'English (en)' : loc === 'hi' ? 'हिन्दी (hi)' : 'العربية (ar)'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {isDirty && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Unsaved changes
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen disabled:opacity-50 rounded-xl shadow-sm transition-colors cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Saving...' : `Save (${activeLang.toUpperCase()})`}</span>
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {errorNotice && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorNotice}</span>
        </div>
      )}

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-6">
        {/* Section Header + Shared Order & Visibility Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div>
            <span className="text-[10px] font-bold tracking-widest uppercase text-khair-botanical">
              HOMEPAGE SECTION • {selectedKey}
            </span>
            <h3 className="font-serif text-xl font-bold text-khair-deepForest">
              {currentMeta.label}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-200">
              <ArrowUpDown className="w-3.5 h-3.5 text-gray-500" />
              <label
                htmlFor="section-sort-order"
                className="text-[11px] font-semibold text-gray-600"
              >
                Display Order:
              </label>
              <input
                id="section-sort-order"
                type="number"
                min={0}
                max={999}
                value={current.sort_order}
                onChange={(e) => {
                  const parsed = parseInt(e.target.value, 10);
                  updateField('sort_order', Number.isNaN(parsed) ? 0 : parsed, true);
                }}
                className="w-16 px-2 py-0.5 text-xs font-mono font-bold text-center rounded-lg border border-gray-200 bg-white focus:border-khair-gold outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => updateField('is_visible', !current.is_visible, true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-full cursor-pointer transition-colors ${
                current.is_visible
                  ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              }`}
            >
              {current.is_visible ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
              <span>{current.is_visible ? 'Visible on Homepage' : 'Hidden'}</span>
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {/* Hero Desktop & Mobile Banner Images */}
          {currentMeta.hasImages && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-khair-warmIvory/30 p-4 rounded-2xl border border-khair-softBeige/80">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-khair-deepForest/10 text-khair-deepForest rounded-full uppercase tracking-wider">
                    Desktop
                  </span>
                  <span className="text-[10px] text-gray-400">≥ 768px (shared across locales)</span>
                </div>
                <ImageDropzone
                  value={current.image_url}
                  onChange={(url) => updateField('image_url', url, true)}
                  folder="khair/homepage"
                  label="Hero Banner — Desktop"
                  aspectRatio="landscape"
                  hint="1920×1080px landscape recommended"
                />
              </div>

              <div className="bg-khair-warmIvory/30 p-4 rounded-2xl border border-khair-softBeige/80">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-khair-botanical/15 text-khair-botanical rounded-full uppercase tracking-wider">
                    Mobile
                  </span>
                  <span className="text-[10px] text-gray-400">
                    &lt; 768px • falls back to desktop
                  </span>
                </div>
                <ImageDropzone
                  value={current.mobile_image_url}
                  onChange={(url) => updateField('mobile_image_url', url, true)}
                  folder="khair/homepage"
                  label="Hero Banner — Mobile"
                  aspectRatio="square"
                  hint="768×900px portrait recommended"
                />
              </div>
            </div>
          )}

          {/* Core Localized Text Fields (rendered on all 7 sections) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Badge / Subtitle ({activeLang.toUpperCase()})
              </label>
              <input
                type="text"
                dir={rtlDir}
                value={current.subtitle}
                onChange={(e) => updateField('subtitle', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Main Headline ({activeLang.toUpperCase()})
              </label>
              <input
                type="text"
                dir={rtlDir}
                value={current.title}
                onChange={(e) => updateField('title', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none font-serif text-base"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Supporting Description ({activeLang.toUpperCase()})
            </label>
            <textarea
              rows={3}
              dir={rtlDir}
              value={current.description}
              onChange={(e) => updateField('description', e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
            />
          </div>

          {/* Primary CTA (hidden for why_choose which does not render CTAs) */}
          {currentMeta.hasCta && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  {currentMeta.ctaLabelTitle || 'Primary CTA Label'} ({activeLang.toUpperCase()})
                </label>
                <input
                  type="text"
                  dir={rtlDir}
                  value={current.cta_label}
                  onChange={(e) => updateField('cta_label', e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  {currentMeta.ctaLinkTitle || 'Primary CTA Link (locale auto-prefixed)'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={current.cta_link}
                  onChange={(e) => updateField('cta_link', e.target.value)}
                  placeholder="/contact#book-appointment"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none font-mono"
                />
              </div>
            </div>
          )}

          {/* HERO: Secondary CTA */}
          {selectedKey === 'hero' && heroContent && (
            <div className="p-5 rounded-2xl bg-khair-warmIvory/30 border border-khair-softBeige space-y-3">
              <div>
                <h4 className="text-xs font-bold text-khair-deepForest uppercase tracking-wider">
                  Secondary CTA Button ({activeLang.toUpperCase()})
                </h4>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Displayed beside the primary CTA in the hero banner (e.g. &ldquo;Our Services&rdquo; → `/departments`).
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Secondary CTA Label ({activeLang.toUpperCase()})
                  </label>
                  <input
                    type="text"
                    dir={rtlDir}
                    value={heroContent.secondary_cta_label}
                    onChange={(e) =>
                      updateContent({
                        ...heroContent,
                        secondary_cta_label: e.target.value,
                      })
                    }
                    placeholder="Our Services"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Secondary CTA Link (locale auto-prefixed)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={heroContent.secondary_cta_link}
                    onChange={(e) =>
                      updateContent({
                        ...heroContent,
                        secondary_cta_link: e.target.value,
                      })
                    }
                    placeholder="/departments"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* INTERNATIONAL CARE: 3 Highlight Cards + Up to 4 Service Perks */}
          {selectedKey === 'international_care' && intlContent && (
            <div className="space-y-6 pt-2 border-t border-gray-100">
              <div className="space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-khair-deepForest uppercase tracking-wider">
                    3 Highlight Cards ({activeLang.toUpperCase()})
                  </h4>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Keys (`airport`, `rooms`, `travel`) are fixed to preserve their dedicated icons.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {HIGHLIGHT_SLOTS.map((slot, idx) => {
                    const card = intlContent.highlights[idx];
                    return (
                      <div
                        key={slot.key}
                        className="p-4 rounded-2xl bg-khair-warmIvory/30 border border-khair-softBeige space-y-3"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-white border border-khair-softBeige flex items-center justify-center flex-shrink-0">
                            {renderHighlightIcon(slot.icon)}
                          </div>
                          <span className="text-[11px] font-bold text-khair-deepForest">
                            {slot.label}
                          </span>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            Card Title ({activeLang.toUpperCase()})
                          </label>
                          <input
                            type="text"
                            dir={rtlDir}
                            value={card?.title || ''}
                            onChange={(e) => updateHighlight(idx, 'title', e.target.value)}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            Card Description ({activeLang.toUpperCase()})
                          </label>
                          <textarea
                            rows={3}
                            dir={rtlDir}
                            value={card?.desc || ''}
                            onChange={(e) => updateHighlight(idx, 'desc', e.target.value)}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* International Service Perks (up to 4) */}
              <div className="p-5 rounded-2xl bg-gray-50/80 border border-gray-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-khair-deepForest uppercase tracking-wider">
                      Bottom Service Perks Strip ({activeLang.toUpperCase()}) — Max 4
                    </h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Short single-line highlights (e.g., Airport Pickup, Multilingual Support, Pre-Arrival Consultation).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addServicePerk}
                    disabled={intlContent.services.length >= 4}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-khair-deepForest bg-white hover:bg-khair-warmIvory border border-khair-gold/40 disabled:opacity-40 rounded-xl cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Perk ({intlContent.services.length}/4)</span>
                  </button>
                </div>

                {intlContent.services.length === 0 ? (
                  <p className="text-xs text-gray-500 italic py-2">
                    No custom perks configured for {activeLang.toUpperCase()}. Public site falls back to default perks until you add items here.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {intlContent.services.map((perk, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-gray-400 w-5 text-center">
                          {idx + 1}.
                        </span>
                        <input
                          type="text"
                          dir={rtlDir}
                          value={perk}
                          onChange={(e) => updateServicePerk(idx, e.target.value)}
                          placeholder="e.g. Coordinated Calicut Airport Pickup"
                          className="flex-1 px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => moveServicePerk(idx, -1)}
                          disabled={idx === 0}
                          title="Move up"
                          className="p-2 text-gray-500 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveServicePerk(idx, 1)}
                          disabled={idx === intlContent.services.length - 1}
                          title="Move down"
                          className="p-2 text-gray-500 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeServicePerk(idx)}
                          title="Remove perk"
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* WHY CHOOSE KHAIR: Pillars List Editor (1–8 items) */}
          {selectedKey === 'why_choose' && pillars && (
            <div className="space-y-4 pt-2 border-t border-gray-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-khair-deepForest uppercase tracking-wider">
                    Trust &amp; Clinical Pillars ({activeLang.toUpperCase()}) — 1 to 8 Items
                  </h4>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Displayed in the dark emerald Why Choose KHAIR banner grid.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addPillar}
                  disabled={pillars.length >= 8}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige border border-khair-gold/40 disabled:opacity-40 rounded-xl cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Pillar ({pillars.length}/8)</span>
                </button>
              </div>

              {pillars.length === 0 ? (
                <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-800">
                  No pillars configured for {activeLang.toUpperCase()}. Click &ldquo;Add Pillar&rdquo; to create 1–8 trust pillars.
                </div>
              ) : (
                <div className="space-y-3">
                  {pillars.map((pillar, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-khair-warmIvory/30 border border-khair-softBeige space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-white border border-khair-softBeige flex items-center justify-center">
                            {renderPillarIcon(pillar.icon)}
                          </div>
                          <span className="text-xs font-bold text-khair-deepForest">
                            Pillar #{idx + 1}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => movePillar(idx, -1)}
                            disabled={idx === 0}
                            title="Move up"
                            className="p-1.5 text-gray-500 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => movePillar(idx, 1)}
                            disabled={idx === pillars.length - 1}
                            title="Move down"
                            className="p-1.5 text-gray-500 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removePillar(idx)}
                            title="Remove pillar"
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <div className="sm:col-span-4">
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            Icon
                          </label>
                          <select
                            value={pillar.icon}
                            onChange={(e) => updatePillar(idx, 'icon', e.target.value)}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                          >
                            {PILLAR_ICONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-4">
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            Pillar Title ({activeLang.toUpperCase()})
                          </label>
                          <input
                            type="text"
                            dir={rtlDir}
                            value={pillar.title}
                            onChange={(e) => updatePillar(idx, 'title', e.target.value)}
                            placeholder="e.g. Integrated Care"
                            className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                          />
                        </div>

                        <div className="sm:col-span-4">
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            Short Description ({activeLang.toUpperCase()})
                          </label>
                          <input
                            type="text"
                            dir={rtlDir}
                            value={pillar.desc}
                            onChange={(e) => updatePillar(idx, 'desc', e.target.value)}
                            placeholder="Ayurveda & modern rehabilitation together"
                            className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* APPOINTMENT CTA: WhatsApp Button Label */}
          {selectedKey === 'appointment_cta' && appointmentContent && (
            <div className="p-5 rounded-2xl bg-khair-warmIvory/30 border border-khair-softBeige space-y-2">
              <label className="block text-xs font-bold text-khair-deepForest">
                WhatsApp Button Label ({activeLang.toUpperCase()})
              </label>
              <p className="text-[11px] text-gray-500">
                Text displayed on the secondary WhatsApp button in the bottom CTA banner.
              </p>
              <input
                type="text"
                dir={rtlDir}
                value={appointmentContent.whatsapp_label}
                onChange={(e) =>
                  updateContent({
                    whatsapp_label: e.target.value,
                  })
                }
                placeholder="Chat on WhatsApp"
                className="w-full sm:max-w-md px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
              />
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
