'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Locale, Page } from '@/types';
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
  Info,
} from 'lucide-react';
import ImageDropzone from '@/components/admin/ImageDropzone';

type PageSlug = 'about' | 'contact' | 'privacy-policy' | 'terms-of-service';

interface CoreValueItem {
  title: string;
  desc: string;
}

interface Props {
  initialPages: Record<string, Record<Locale, Page>>;
  initialPublished: Record<string, boolean>;
}

const PAGE_TABS: Array<{ slug: PageSlug; label: string }> = [
  { slug: 'about', label: 'About Us' },
  { slug: 'contact', label: 'Contact Page' },
  { slug: 'privacy-policy', label: 'Privacy Policy' },
  { slug: 'terms-of-service', label: 'Terms of Service' },
];

function clonePages(
  pages: Record<string, Record<Locale, Page>>
): Record<string, Record<Locale, Page>> {
  return JSON.parse(JSON.stringify(pages));
}

function normalizeValues(raw: unknown): CoreValueItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item: any) => ({
    title: typeof item?.title === 'string' ? item.title : '',
    desc: typeof item?.desc === 'string' ? item.desc : '',
  }));
}

function normalizeFacilities(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item: unknown) => (typeof item === 'string' ? item : ''));
}

function getPageSnapshot(
  pages: Record<string, Record<Locale, Page>>,
  publishedMap: Record<string, boolean>,
  slug: PageSlug,
  locale: Locale
) {
  const cur = pages[slug]?.[locale];
  const content = (cur?.content && typeof cur.content === 'object' ? cur.content : {}) as Record<
    string,
    any
  >;
  const featuredImage = cur?.featured_image || pages[slug]?.en?.featured_image || '';
  const isPublished = publishedMap[slug] !== false;

  if (slug === 'about') {
    return {
      is_published: isPublished,
      featured_image: featuredImage,
      title: cur?.title || '',
      subtitle: cur?.subtitle || '',
      content: {
        story: typeof content.story === 'string' ? content.story : '',
        philosophy: typeof content.philosophy === 'string' ? content.philosophy : '',
        mission: typeof content.mission === 'string' ? content.mission : '',
        vision: typeof content.vision === 'string' ? content.vision : '',
        values: normalizeValues(content.values),
        facilities: normalizeFacilities(content.facilities),
      },
    };
  }

  if (slug === 'contact') {
    return {
      is_published: isPublished,
      featured_image: '',
      title: cur?.title || '',
      subtitle: cur?.subtitle || '',
      content: {
        intro: typeof content.intro === 'string' ? content.intro : '',
        working_hours: typeof content.working_hours === 'string' ? content.working_hours : '',
      },
    };
  }

  return {
    is_published: isPublished,
    featured_image: '',
    title: cur?.title || '',
    subtitle: cur?.subtitle || '',
    content: {
      effective_date: typeof content.effective_date === 'string' ? content.effective_date : '',
      body: typeof content.body === 'string' ? content.body : '',
    },
  };
}

export default function PagesCmsClient({ initialPages, initialPublished }: Props) {
  const router = useRouter();
  const [pages, setPages] = useState<Record<string, Record<Locale, Page>>>(() =>
    clonePages(initialPages)
  );
  const [savedPages, setSavedPages] = useState<Record<string, Record<Locale, Page>>>(() =>
    clonePages(initialPages)
  );
  const [publishedMap, setPublishedMap] = useState<Record<string, boolean>>(() => ({
    ...initialPublished,
  }));
  const [savedPublishedMap, setSavedPublishedMap] = useState<Record<string, boolean>>(() => ({
    ...initialPublished,
  }));

  const [selectedPage, setSelectedPage] = useState<PageSlug>('about');
  const [activeLang, setActiveLang] = useState<Locale>('en');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const currentSnapshot = useMemo(
    () => getPageSnapshot(pages, publishedMap, selectedPage, activeLang),
    [pages, publishedMap, selectedPage, activeLang]
  );

  const savedSnapshot = useMemo(
    () => getPageSnapshot(savedPages, savedPublishedMap, selectedPage, activeLang),
    [savedPages, savedPublishedMap, selectedPage, activeLang]
  );

  const isDirty = useMemo(
    () => JSON.stringify(currentSnapshot) !== JSON.stringify(savedSnapshot),
    [currentSnapshot, savedSnapshot]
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

  const confirmDiscardIfDirty = (): boolean => {
    if (!isDirty) return true;
    const confirmed = window.confirm(
      'You have unsaved changes on this page. Discard unsaved changes and switch?'
    );
    if (confirmed) {
      setPages(clonePages(savedPages));
      setPublishedMap({ ...savedPublishedMap });
      setErrorNotice(null);
    }
    return confirmed;
  };

  const handleSelectPage = (slug: PageSlug) => {
    if (slug === selectedPage) return;
    if (!confirmDiscardIfDirty()) return;
    setSelectedPage(slug);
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

  const curPage =
    pages[selectedPage]?.[activeLang] ||
    ({
      id: selectedPage,
      slug: selectedPage,
      title: '',
      subtitle: '',
      featured_image: pages[selectedPage]?.en?.featured_image || '',
      content: {},
    } as Page);

  const curContent = (
    curPage.content && typeof curPage.content === 'object' ? curPage.content : {}
  ) as Record<string, any>;

  const curPublished = publishedMap[selectedPage] !== false;

  const updatePageField = (field: 'title' | 'subtitle' | 'featured_image', value: string) => {
    setPages((prev) => {
      const next = { ...prev };
      const slugGroup = { ...(next[selectedPage] || {}) } as Record<Locale, Page>;
      const locales: Locale[] = field === 'featured_image' ? ['en', 'hi', 'ar'] : [activeLang];
      for (const loc of locales) {
        const base =
          slugGroup[loc] ||
          ({ id: selectedPage, slug: selectedPage, title: '', content: {} } as Page);
        slugGroup[loc] = { ...base, [field]: value };
      }
      next[selectedPage] = slugGroup;
      return next;
    });
  };

  const updateContentKey = (key: string, value: any) => {
    setPages((prev) => {
      const next = { ...prev };
      const slugGroup = { ...(next[selectedPage] || {}) } as Record<Locale, Page>;
      const base =
        slugGroup[activeLang] ||
        ({ id: selectedPage, slug: selectedPage, title: '', content: {} } as Page);
      slugGroup[activeLang] = {
        ...base,
        content: {
          ...(base.content && typeof base.content === 'object' ? base.content : {}),
          [key]: value,
        },
      };
      next[selectedPage] = slugGroup;
      return next;
    });
  };

  // About Values helpers
  const aboutValues = normalizeValues(curContent.values);

  const addValueItem = () => {
    updateContentKey('values', [...aboutValues, { title: '', desc: '' }]);
  };

  const updateValueItem = (index: number, field: keyof CoreValueItem, val: string) => {
    const next = aboutValues.map((v, i) => (i === index ? { ...v, [field]: val } : v));
    updateContentKey('values', next);
  };

  const removeValueItem = (index: number) => {
    updateContentKey(
      'values',
      aboutValues.filter((_, i) => i !== index)
    );
  };

  const moveValueItem = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= aboutValues.length) return;
    const next = [...aboutValues];
    [next[index], next[target]] = [next[target], next[index]];
    updateContentKey('values', next);
  };

  // About Facilities helpers
  const aboutFacilities = normalizeFacilities(curContent.facilities);

  const addFacilityItem = () => {
    updateContentKey('facilities', [...aboutFacilities, '']);
  };

  const updateFacilityItem = (index: number, val: string) => {
    const next = aboutFacilities.map((f, i) => (i === index ? val : f));
    updateContentKey('facilities', next);
  };

  const removeFacilityItem = (index: number) => {
    updateContentKey(
      'facilities',
      aboutFacilities.filter((_, i) => i !== index)
    );
  };

  const moveFacilityItem = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= aboutFacilities.length) return;
    const next = [...aboutFacilities];
    [next[index], next[target]] = [next[target], next[index]];
    updateContentKey('facilities', next);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    setErrorNotice(null);

    try {
      const cleanedValues = aboutValues
        .map((v) => ({ title: v.title.trim(), desc: v.desc.trim() }))
        .filter((v) => v.title.length > 0 || v.desc.length > 0);
      const cleanedFacilities = aboutFacilities.map((f) => f.trim()).filter(Boolean);

      const payloadContent =
        selectedPage === 'about'
          ? {
              story: curContent.story || '',
              philosophy: curContent.philosophy || '',
              mission: curContent.mission || '',
              vision: curContent.vision || '',
              featured_image: curPage.featured_image || '',
              values: cleanedValues,
              facilities: cleanedFacilities,
            }
          : selectedPage === 'contact'
          ? {
              intro: curContent.intro || '',
              working_hours: curContent.working_hours || '',
            }
          : {
              effective_date: curContent.effective_date ?? '',
              body: curContent.body || '',
            };

      const res = await fetch('/api/admin/content/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'page',
          payload: {
            slug: selectedPage,
            featured_image: selectedPage === 'about' ? curPage.featured_image || '' : undefined,
            is_published: curPublished,
            locale: activeLang,
            title: curPage.title || selectedPage,
            subtitle: curPage.subtitle || '',
            content: payloadContent,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save page');

      const applyCommitted = (prev: Record<string, Record<Locale, Page>>) => {
        const next = clonePages(prev);
        const slugGroup = { ...(next[selectedPage] || {}) } as Record<Locale, Page>;
        if (selectedPage === 'about') {
          for (const loc of ['en', 'hi', 'ar'] as Locale[]) {
            const base =
              slugGroup[loc] ||
              ({ id: selectedPage, slug: selectedPage, title: '', content: {} } as Page);
            slugGroup[loc] = {
              ...base,
              featured_image: curPage.featured_image || '',
            };
          }
        }
        const activeBase =
          slugGroup[activeLang] ||
          ({ id: selectedPage, slug: selectedPage, title: '', content: {} } as Page);
        slugGroup[activeLang] = {
          ...activeBase,
          title: curPage.title || '',
          subtitle: curPage.subtitle || '',
          content: payloadContent,
        };
        next[selectedPage] = slugGroup;
        return next;
      };

      setPages((prev) => applyCommitted(prev));
      setSavedPages((prev) => applyCommitted(prev));
      setSavedPublishedMap((prev) => ({ ...prev, [selectedPage]: curPublished }));

      setSavedNotice(
        `"${selectedPage}" (${activeLang.toUpperCase()}) saved to Supabase successfully.`
      );
      setTimeout(() => setSavedNotice(null), 5000);
      router.refresh();
    } catch (err: any) {
      setErrorNotice(err.message || 'Error updating page');
    } finally {
      setSaving(false);
    }
  };

  const rtlDir = activeLang === 'ar' ? 'rtl' : 'ltr';
  const currentTabLabel = PAGE_TABS.find((t) => t.slug === selectedPage)?.label || selectedPage;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-gray-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {PAGE_TABS.map((tab) => {
            const pub = publishedMap[tab.slug] !== false;
            return (
              <button
                key={tab.slug}
                type="button"
                onClick={() => handleSelectPage(tab.slug)}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                  selectedPage === tab.slug
                    ? 'bg-khair-deepForest text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span>{tab.label}</span>
                {!pub && <EyeOff className="w-3 h-3 opacity-70" />}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Globe className="w-4 h-4 text-khair-goldDark" />
          {(['en', 'hi', 'ar'] as Locale[]).map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => handleSelectLang(loc)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeLang === loc
                  ? 'bg-khair-gold text-khair-deepForest font-bold'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {loc.toUpperCase()}
            </button>
          ))}

          {isDirty && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold ml-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Unsaved changes
            </span>
          )}

          <button
            type="submit"
            disabled={saving}
            className="ml-1 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen disabled:opacity-50 rounded-xl cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{saving ? 'Saving...' : `Save (${activeLang.toUpperCase()})`}</span>
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {errorNotice && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorNotice}</span>
        </div>
      )}

      {/* Page Status Bar (Published / Draft toggle shared across locales) */}
      <div className="bg-white rounded-3xl px-6 py-4 border border-gray-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-khair-botanical">
            PAGE • /{selectedPage}
          </span>
          <h3 className="font-serif text-lg font-bold text-khair-deepForest">{currentTabLabel}</h3>
        </div>

        <button
          type="button"
          onClick={() =>
            setPublishedMap((prev) => ({
              ...prev,
              [selectedPage]: !curPublished,
            }))
          }
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-full cursor-pointer transition-colors ${
            curPublished
              ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
              : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
          }`}
        >
          {curPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          <span>{curPublished ? 'Published' : 'Unpublished (Draft)'}</span>
        </button>
      </div>

      {selectedPage === 'about' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-6">
          <div className="bg-khair-warmIvory/30 p-5 rounded-2xl border border-khair-softBeige/80">
            <ImageDropzone
              value={curPage.featured_image || ''}
              onChange={(url) => updatePageField('featured_image', url)}
              folder="khair/pages"
              label="About Us Facility & Heritage Showcase Image"
              aspectRatio="banner"
              hint="Drag & drop high-res facility, hospital campus or treatment room photo (shared across locales)"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Page Title ({activeLang.toUpperCase()})
              </label>
              <input
                type="text"
                dir={rtlDir}
                value={curPage.title || ''}
                onChange={(e) => updatePageField('title', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Subtitle ({activeLang.toUpperCase()})
              </label>
              <input
                type="text"
                dir={rtlDir}
                value={curPage.subtitle || ''}
                onChange={(e) => updatePageField('subtitle', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Brand Story &amp; Heritage Narrative ({activeLang.toUpperCase()})
            </label>
            <textarea
              rows={4}
              dir={rtlDir}
              value={curContent.story || ''}
              onChange={(e) => updateContentKey('story', e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Healthcare Philosophy Quote ({activeLang.toUpperCase()})
            </label>
            <textarea
              rows={3}
              dir={rtlDir}
              value={curContent.philosophy || ''}
              onChange={(e) => updateContentKey('philosophy', e.target.value)}
              placeholder="Highlighted callout quote displayed beneath the heritage story..."
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Our Mission ({activeLang.toUpperCase()})
              </label>
              <textarea
                rows={3}
                dir={rtlDir}
                value={curContent.mission || ''}
                onChange={(e) => updateContentKey('mission', e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Our Vision ({activeLang.toUpperCase()})
              </label>
              <textarea
                rows={3}
                dir={rtlDir}
                value={curContent.vision || ''}
                onChange={(e) => updateContentKey('vision', e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
              />
            </div>
          </div>

          {/* Core Values List Editor */}
          <div className="pt-4 border-t border-gray-100 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold text-khair-deepForest uppercase tracking-wider">
                  Core Values ({activeLang.toUpperCase()})
                </h4>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Rendered as numbered cards in the &ldquo;Our Core Values&rdquo; section on the About page.
                </p>
              </div>
              <button
                type="button"
                onClick={addValueItem}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige border border-khair-gold/40 rounded-xl cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Value</span>
              </button>
            </div>

            {aboutValues.length === 0 ? (
              <p className="text-xs text-gray-500 italic py-2">
                No core values added for {activeLang.toUpperCase()} yet.
              </p>
            ) : (
              <div className="space-y-3">
                {aboutValues.map((val, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-khair-warmIvory/30 border border-khair-softBeige space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-khair-deepForest">
                        Value #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveValueItem(idx, -1)}
                          disabled={idx === 0}
                          title="Move up"
                          className="p-1.5 text-gray-500 hover:bg-white rounded-lg disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveValueItem(idx, 1)}
                          disabled={idx === aboutValues.length - 1}
                          title="Move down"
                          className="p-1.5 text-gray-500 hover:bg-white rounded-lg disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeValueItem(idx)}
                          title="Remove value"
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-5">
                        <input
                          type="text"
                          dir={rtlDir}
                          value={val.title}
                          onChange={(e) => updateValueItem(idx, 'title', e.target.value)}
                          placeholder="Value title (e.g. Heritage & Authenticity)"
                          className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                        />
                      </div>
                      <div className="sm:col-span-7">
                        <input
                          type="text"
                          dir={rtlDir}
                          value={val.desc}
                          onChange={(e) => updateValueItem(idx, 'desc', e.target.value)}
                          placeholder="Short supporting description"
                          className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Healing Facilities List Editor */}
          <div className="pt-4 border-t border-gray-100 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold text-khair-deepForest uppercase tracking-wider">
                  Healing Facilities List ({activeLang.toUpperCase()})
                </h4>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Displayed in the Clinical Infrastructure showcase on the About page.
                </p>
              </div>
              <button
                type="button"
                onClick={addFacilityItem}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige border border-khair-gold/40 rounded-xl cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Facility</span>
              </button>
            </div>

            {aboutFacilities.length === 0 ? (
              <p className="text-xs text-gray-500 italic py-2">
                No facilities listed for {activeLang.toUpperCase()} yet.
              </p>
            ) : (
              <div className="space-y-2">
                {aboutFacilities.map((fac, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-gray-400 w-5 text-center">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      dir={rtlDir}
                      value={fac}
                      onChange={(e) => updateFacilityItem(idx, e.target.value)}
                      placeholder="e.g. Dedicated Neuro-Rehabilitation & Physiotherapy Suites"
                      className="flex-1 px-3 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => moveFacilityItem(idx, -1)}
                      disabled={idx === 0}
                      title="Move up"
                      className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveFacilityItem(idx, 1)}
                      disabled={idx === aboutFacilities.length - 1}
                      title="Move down"
                      className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFacilityItem(idx)}
                      title="Remove facility"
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

      {selectedPage === 'contact' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Page Title ({activeLang.toUpperCase()})
              </label>
              <input
                type="text"
                dir={rtlDir}
                value={curPage.title || ''}
                onChange={(e) => updatePageField('title', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Contact Page Subtitle ({activeLang.toUpperCase()})
              </label>
              <input
                type="text"
                dir={rtlDir}
                value={curPage.subtitle || ''}
                onChange={(e) => updatePageField('subtitle', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Working Hours ({activeLang.toUpperCase()})
            </label>
            <input
              type="text"
              dir={rtlDir}
              value={curContent.working_hours || ''}
              onChange={(e) => updateContentKey('working_hours', e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Intro Copy ({activeLang.toUpperCase()})
            </label>
            <p className="text-[11px] text-gray-500 mb-1.5">
              Displayed publicly alongside the page subtitle on the Contact page.
            </p>
            <textarea
              rows={3}
              dir={rtlDir}
              value={curContent.intro || ''}
              onChange={(e) => updateContentKey('intro', e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
            />
          </div>
        </div>
      )}

      {(selectedPage === 'privacy-policy' || selectedPage === 'terms-of-service') && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Document Title ({activeLang.toUpperCase()})
              </label>
              <input
                type="text"
                dir={rtlDir}
                value={curPage.title || ''}
                onChange={(e) => updatePageField('title', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Effective Date ({activeLang.toUpperCase()})
              </label>
              <input
                type="text"
                dir={rtlDir}
                value={curContent.effective_date ?? ''}
                onChange={(e) => updateContentKey('effective_date', e.target.value)}
                placeholder="e.g. October 2026"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Subtitle ({activeLang.toUpperCase()})
            </label>
            <input
              type="text"
              dir={rtlDir}
              value={curPage.subtitle || ''}
              onChange={(e) => updatePageField('subtitle', e.target.value)}
              placeholder="Optional summary line displayed under the document heading"
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-gray-700">
              Full Policy Text ({activeLang.toUpperCase()})
            </label>

            <div className="p-3 rounded-2xl bg-khair-warmIvory/40 border border-khair-softBeige text-[11px] text-gray-600 flex items-start gap-2">
              <Info className="w-4 h-4 text-khair-botanical flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-khair-deepForest">Supported Formatting:</p>
                <ul className="space-y-0.5 list-disc list-inside">
                  <li>
                    Start a line with <code className="px-1 py-0.5 bg-white rounded border border-gray-200 font-mono text-[10px]">## Heading</code> for section headings.
                  </li>
                  <li>Separate paragraphs with a blank line.</li>
                  <li>
                    Start a line with <code className="px-1 py-0.5 bg-white rounded border border-gray-200 font-mono text-[10px]">- Bullet item</code> for bulleted lists.
                  </li>
                </ul>
              </div>
            </div>

            <textarea
              rows={12}
              dir={rtlDir}
              value={curContent.body || ''}
              onChange={(e) => updateContentKey('body', e.target.value)}
              placeholder={'## 1. Overview\n\nWrite your policy paragraph here.\n\n- Key point one\n- Key point two'}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none leading-relaxed font-mono"
            />
          </div>
        </div>
      )}
    </form>
  );
}
