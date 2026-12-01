'use client';

import { useState } from 'react';
import { Locale, Page } from '@/types';
import { Save, Globe, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import ImageDropzone from '@/components/admin/ImageDropzone';

type PageSlug = 'about' | 'contact' | 'privacy-policy' | 'terms-of-service';

interface Props {
  initialPages: Record<string, Record<Locale, Page>>;
}

export default function PagesCmsClient({ initialPages }: Props) {
  const [pages, setPages] = useState<Record<string, Record<Locale, Page>>>(initialPages);
  const [selectedPage, setSelectedPage] = useState<PageSlug>('about');
  const [activeLang, setActiveLang] = useState<Locale>('en');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const curPage = pages[selectedPage]?.[activeLang] || ({
    id: selectedPage,
    slug: selectedPage,
    title: '',
    subtitle: '',
    featured_image: pages[selectedPage]?.en?.featured_image || '',
    content: {},
  } as Page);

  const curContent = (curPage.content && typeof curPage.content === 'object' ? curPage.content : {}) as Record<string, any>;

  const updatePageField = (field: 'title' | 'subtitle' | 'featured_image', value: string) => {
    setPages((prev) => {
      const next = { ...prev };
      const slugGroup = { ...(next[selectedPage] || {}) } as Record<Locale, Page>;
      const locales: Locale[] = field === 'featured_image' ? ['en', 'hi', 'ar'] : [activeLang];
      for (const loc of locales) {
        const base = slugGroup[loc] || ({ id: selectedPage, slug: selectedPage, title: '', content: {} } as Page);
        slugGroup[loc] = { ...base, [field]: value };
      }
      next[selectedPage] = slugGroup;
      return next;
    });
  };

  const updateContentKey = (key: string, value: string) => {
    setPages((prev) => {
      const next = { ...prev };
      const slugGroup = { ...(next[selectedPage] || {}) } as Record<Locale, Page>;
      const base = slugGroup[activeLang] || ({ id: selectedPage, slug: selectedPage, title: '', content: {} } as Page);
      slugGroup[activeLang] = {
        ...base,
        content: {
          ...(base.content || {}),
          [key]: value,
        },
      };
      next[selectedPage] = slugGroup;
      return next;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    setErrorNotice(null);

    try {
      const payloadContent =
        selectedPage === 'about'
          ? {
              story: curContent.story || '',
              mission: curContent.mission || '',
              vision: curContent.vision || '',
              philosophy: curContent.philosophy || '',
              featured_image: curPage.featured_image || '',
            }
          : selectedPage === 'contact'
          ? {
              intro: curContent.intro || '',
              working_hours: curContent.working_hours || '',
            }
          : {
              body: curContent.body || '',
              effective_date: curContent.effective_date || 'October 2026',
            };

      const res = await fetch('/api/admin/content/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'page',
          payload: {
            slug: selectedPage,
            featured_image: selectedPage === 'about' ? curPage.featured_image || '' : undefined,
            is_published: true,
            locale: activeLang,
            title: curPage.title || selectedPage,
            subtitle: curPage.subtitle || '',
            content: payloadContent,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save page');

      setSavedNotice(`"${selectedPage}" (${activeLang.toUpperCase()}) saved to Supabase successfully.`);
      setTimeout(() => setSavedNotice(null), 5000);
    } catch (err: any) {
      setErrorNotice(err.message || 'Error updating page');
    } finally {
      setSaving(false);
    }
  };

  const pageTabs: Array<{ slug: PageSlug; label: string }> = [
    { slug: 'about', label: 'About Us' },
    { slug: 'contact', label: 'Contact Page' },
    { slug: 'privacy-policy', label: 'Privacy Policy' },
    { slug: 'terms-of-service', label: 'Terms of Service' },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-gray-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {pageTabs.map((tab) => (
            <button
              key={tab.slug}
              type="button"
              onClick={() => setSelectedPage(tab.slug)}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                selectedPage === tab.slug
                  ? 'bg-khair-deepForest text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-khair-goldDark" />
          {(['en', 'hi', 'ar'] as Locale[]).map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => setActiveLang(loc)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeLang === loc
                  ? 'bg-khair-gold text-khair-deepForest font-bold'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {loc.toUpperCase()}
            </button>
          ))}
          <button
            type="submit"
            disabled={saving}
            className="ml-2 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen disabled:opacity-50 rounded-xl cursor-pointer"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saving ? 'Saving...' : 'Save'}</span>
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

      {selectedPage === 'about' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-6">
          <div className="bg-khair-warmIvory/30 p-5 rounded-2xl border border-khair-softBeige/80">
            <ImageDropzone
              value={curPage.featured_image || ''}
              onChange={(url) => updatePageField('featured_image', url)}
              folder="khair/pages"
              label="About Us Facility & Heritage Showcase Image"
              aspectRatio="banner"
              hint="Drag & drop high-res facility, hospital campus or treatment room photo"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Page Title ({activeLang.toUpperCase()})
              </label>
              <input
                type="text"
                dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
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
                dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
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
              dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
              value={curContent.story || ''}
              onChange={(e) => updateContentKey('story', e.target.value)}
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
                dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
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
                dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                value={curContent.vision || ''}
                onChange={(e) => updateContentKey('vision', e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
              />
            </div>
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
                dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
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
                dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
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
              dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
              value={curContent.working_hours || ''}
              onChange={(e) => updateContentKey('working_hours', e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Intro Copy ({activeLang.toUpperCase()})
            </label>
            <textarea
              rows={3}
              dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
              value={curContent.intro || ''}
              onChange={(e) => updateContentKey('intro', e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
            />
          </div>
        </div>
      )}

      {(selectedPage === 'privacy-policy' || selectedPage === 'terms-of-service') && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Document Title ({activeLang.toUpperCase()})
              </label>
              <input
                type="text"
                dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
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
                value={curContent.effective_date || 'October 2026'}
                onChange={(e) => updateContentKey('effective_date', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Full Policy Text ({activeLang.toUpperCase()})
            </label>
            <textarea
              rows={10}
              dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
              value={curContent.body || ''}
              onChange={(e) => updateContentKey('body', e.target.value)}
              placeholder="Enter policy sections separated by blank lines..."
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none leading-relaxed"
            />
          </div>
        </div>
      )}
    </form>
  );
}
