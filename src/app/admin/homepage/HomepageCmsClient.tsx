'use client';

import { useState } from 'react';
import { HomepageSection, Locale } from '@/types';
import { Save, Globe, CheckCircle2, Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import ImageDropzone from '@/components/admin/ImageDropzone';

interface Props {
  initialByLocale: Record<Locale, Record<string, HomepageSection>>;
}

const EDITABLE_SECTIONS = [
  { key: 'hero', label: '01 — Hero Banner & Headline', hasImages: true },
  { key: 'departments', label: '02 — Clinical Departments Header', hasImages: false },
  { key: 'why_choose', label: '03 — Why Choose KHAIR', hasImages: false },
  { key: 'doctors', label: '04 — Medical Experts Section', hasImages: false },
  { key: 'gallery_preview', label: '05 — Gallery Preview Section', hasImages: false },
  { key: 'appointment_cta', label: '06 — Bottom Consultation CTA Banner', hasImages: false },
];

export default function HomepageCmsClient({ initialByLocale }: Props) {
  const [byLocale, setByLocale] = useState<Record<Locale, Record<string, HomepageSection>>>(
    initialByLocale
  );
  const [activeLang, setActiveLang] = useState<Locale>('en');
  const [selectedKey, setSelectedKey] = useState<string>('hero');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const raw = byLocale[activeLang]?.[selectedKey] || byLocale.en?.[selectedKey];
  const current = {
    section_key: selectedKey,
    is_visible: raw?.is_visible !== false,
    title: byLocale[activeLang]?.[selectedKey]?.title ?? '',
    subtitle: byLocale[activeLang]?.[selectedKey]?.subtitle ?? '',
    description: byLocale[activeLang]?.[selectedKey]?.description ?? '',
    cta_label: byLocale[activeLang]?.[selectedKey]?.cta_label ?? '',
    cta_link: byLocale[activeLang]?.[selectedKey]?.cta_link ?? '',
    image_url: raw?.image_url || '',
    mobile_image_url: raw?.mobile_image_url || raw?.metadata?.mobile_image_url || '',
  };

  const updateField = (field: string, val: any, sharedAcrossLocales = false) => {
    setByLocale((prev) => {
      const next = { ...prev };
      const localesToUpdate: Locale[] = sharedAcrossLocales ? ['en', 'hi', 'ar'] : [activeLang];
      for (const loc of localesToUpdate) {
        const existing = next[loc]?.[selectedKey] || ({
          id: selectedKey,
          section_key: selectedKey,
          is_visible: true,
          sort_order: 1,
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorNotice(null);
    setSavedNotice(null);

    try {
      const res = await fetch('/api/admin/content/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'homepage_section',
          payload: {
            section_key: selectedKey,
            image_url: current.image_url,
            mobile_image_url: current.mobile_image_url,
            is_visible: current.is_visible,
            locale: activeLang,
            title: current.title,
            subtitle: current.subtitle,
            description: current.description,
            cta_label: current.cta_label,
            cta_link: current.cta_link,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save section');

      setSavedNotice(
        `Section "${selectedKey}" (${activeLang.toUpperCase()}) saved to Supabase successfully.`
      );
      setTimeout(() => setSavedNotice(null), 5000);
    } catch (err: any) {
      setErrorNotice(err.message || 'Failed to save homepage section.');
    } finally {
      setSaving(false);
    }
  };

  const currentMeta = EDITABLE_SECTIONS.find((s) => s.key === selectedKey) || EDITABLE_SECTIONS[0];

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Section Selector */}
      <div className="bg-white p-4 rounded-3xl border border-gray-200 shadow-sm flex flex-wrap gap-2">
        {EDITABLE_SECTIONS.map((sec) => {
          const vis = byLocale.en?.[sec.key]?.is_visible !== false;
          return (
            <button
              key={sec.key}
              type="button"
              onClick={() => setSelectedKey(sec.key)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedKey === sec.key
                  ? 'bg-khair-deepForest text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span>{sec.label}</span>
              {!vis && <EyeOff className="w-3 h-3 opacity-70" />}
            </button>
          );
        })}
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
              onClick={() => setActiveLang(loc)}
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

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen disabled:opacity-50 rounded-xl shadow-sm transition-colors cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : `Save (${activeLang.toUpperCase()})`}</span>
        </button>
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
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div>
            <span className="text-[10px] font-bold tracking-widest uppercase text-khair-botanical">
              HOMEPAGE SECTION
            </span>
            <h3 className="font-serif text-xl font-bold text-khair-deepForest">
              {currentMeta.label}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => updateField('is_visible', !current.is_visible, true)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full cursor-pointer ${
              current.is_visible ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'
            }`}
          >
            {current.is_visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{current.is_visible ? 'Visible' : 'Hidden'}</span>
          </button>
        </div>

        <div className="space-y-6">
          {currentMeta.hasImages && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-khair-warmIvory/30 p-4 rounded-2xl border border-khair-softBeige/80">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-khair-deepForest/10 text-khair-deepForest rounded-full uppercase tracking-wider">
                    Desktop
                  </span>
                  <span className="text-[10px] text-gray-400">≥ 768px</span>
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
                  <span className="text-[10px] text-gray-400">&lt; 768px • falls back to desktop</span>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Badge / Subtitle ({activeLang.toUpperCase()})
              </label>
              <input
                type="text"
                dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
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
                dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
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
              dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
              value={current.description}
              onChange={(e) => updateField('description', e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Primary CTA Label ({activeLang.toUpperCase()})
              </label>
              <input
                type="text"
                dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                value={current.cta_label}
                onChange={(e) => updateField('cta_label', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Primary CTA Link (locale auto-prefixed)
              </label>
              <input
                type="text"
                value={current.cta_link}
                onChange={(e) => updateField('cta_link', e.target.value)}
                placeholder="/contact#book-appointment"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none font-mono"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
