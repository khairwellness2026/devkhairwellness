'use client';

import { useState } from 'react';
import { SeoMetadata, Locale } from '@/types';
import { Globe, Edit3, Save, X, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

const CORE_ROUTES = [
  { path: '/', label: 'Home Page' },
  { path: '/about', label: 'About Us' },
  { path: '/departments', label: 'Departments Listing' },
  { path: '/doctors', label: 'Doctors Directory' },
  { path: '/gallery', label: 'Gallery' },
  { path: '/contact', label: 'Contact & Booking' },
  { path: '/privacy-policy', label: 'Privacy Policy' },
  { path: '/terms-of-service', label: 'Terms of Service' },
];

export default function SeoManagerClient({ initialRecords }: { initialRecords: SeoMetadata[] }) {
  const [records, setRecords] = useState<SeoMetadata[]>(initialRecords);
  const [activeLocale, setActiveLocale] = useState<Locale>('en');
  const [editingPath, setEditingPath] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    og_title: '',
    og_description: '',
    og_image: '',
    canonical_url: '',
    robots: 'index, follow',
  });

  const findRecord = (path: string, locale: Locale) =>
    records.find((r) => r.route_path === path && r.locale === locale);

  const openEditor = (path: string) => {
    const existing = findRecord(path, activeLocale);
    setEditingPath(path);
    setForm({
      title: existing?.title || '',
      description: existing?.description || '',
      og_title: existing?.og_title || '',
      og_description: existing?.og_description || '',
      og_image: existing?.og_image || '',
      canonical_url: existing?.canonical_url || '',
      robots: existing?.robots || 'index, follow',
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPath) return;

    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/seo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          route_path: editingPath,
          locale: activeLocale,
          ...form,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update SEO metadata');

      setRecords((prev) => {
        const idx = prev.findIndex(
          (r) => r.route_path === editingPath && r.locale === activeLocale
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = data.record;
          return next;
        }
        return [...prev, data.record];
      });
      setNotice({ type: 'success', msg: `SEO metadata saved for ${editingPath} (${activeLocale.toUpperCase()}).` });
      setEditingPath(null);
    } catch (err: any) {
      setNotice({ type: 'error', msg: err.message || 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-khair-goldDark" />
          <span className="text-xs font-bold text-gray-700">Locale:</span>
          {(['en', 'hi', 'ar'] as Locale[]).map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => setActiveLocale(loc)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeLocale === loc
                  ? 'bg-khair-deepForest text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {loc === 'en' ? 'English (en)' : loc === 'hi' ? 'हिन्दी (hi)' : 'العربية (ar)'}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div
          className={`p-3.5 rounded-2xl border text-xs flex items-center gap-2 ${
            notice.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{notice.msg}</span>
        </div>
      )}

      <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-4">
        <h3 className="font-serif text-lg font-bold text-khair-deepForest">
          Route Metadata ({activeLocale.toUpperCase()})
        </h3>

        <div className="divide-y divide-gray-100">
          {CORE_ROUTES.map((r) => {
            const rec = findRecord(r.path, activeLocale);
            return (
              <div key={r.path} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-mono text-xs font-bold text-khair-deepForest bg-khair-warmIvory px-2 py-0.5 rounded border border-khair-gold/30">
                    /{activeLocale}{r.path === '/' ? '' : r.path}
                  </span>
                  <h4 className="text-sm font-semibold text-gray-800 mt-1">
                    {rec?.title || `${r.label} (Not configured for ${activeLocale.toUpperCase()})`}
                  </h4>
                  <p className="text-[11px] text-gray-500 line-clamp-1">
                    {rec?.description || 'Click Edit to configure localized SEO title and description.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openEditor(r.path)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-xl border border-khair-gold/30 cursor-pointer self-start sm:self-center flex-shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit SEO</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {editingPath && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingPath(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-5 shadow-2xl border border-khair-gold/30"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-bold tracking-widest uppercase text-khair-botanical">
                  SEO EDITOR ({activeLocale.toUpperCase()})
                </span>
                <h3 className="font-serif text-xl font-bold text-khair-deepForest">{editingPath}</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingPath(null)}
                className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Meta Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Meta Description *</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">OG Title</label>
                  <input
                    type="text"
                    value={form.og_title}
                    onChange={(e) => setForm({ ...form, og_title: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Robots</label>
                  <input
                    type="text"
                    value={form.robots}
                    onChange={(e) => setForm({ ...form, robots: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">OG Image URL</label>
                <input
                  type="text"
                  value={form.og_image}
                  onChange={(e) => setForm({ ...form, og_image: e.target.value })}
                  placeholder="/images/hero/hero-ayurveda-still-life.jpg"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                />
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingPath(null)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen disabled:opacity-50 rounded-xl cursor-pointer"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{saving ? 'Saving...' : 'Save SEO'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
