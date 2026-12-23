'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { SeoMetadata, Locale, UserRole } from '@/types';
import {
  Globe,
  Edit3,
  Save,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import ImageDropzone from '@/components/admin/ImageDropzone';

const CORE_ROUTES = [
  { path: '/', label: 'Home Page' },
  { path: '/about', label: 'About Us' },
  { path: '/departments', label: 'Departments Listing' },
  { path: '/doctors', label: 'Doctors Directory' },
  { path: '/gallery', label: 'Gallery' },
  { path: '/locations', label: 'Locations Hub (Kerala)' },
  { path: '/locations/kondotty', label: 'Location — Kondotty' },
  { path: '/locations/calicut', label: 'Location — Calicut (Kozhikode)' },
  { path: '/locations/kottakkal', label: 'Location — Kottakkal' },
  { path: '/locations/kerala', label: 'Location — Kerala' },
  { path: '/contact', label: 'Contact & Booking' },
  { path: '/privacy-policy', label: 'Privacy Policy' },
  { path: '/terms-of-service', label: 'Terms of Service' },
];

interface Props {
  initialRecords: SeoMetadata[];
  userRole: UserRole;
}

export default function SeoManagerClient({ initialRecords, userRole }: Props) {
  const router = useRouter();
  const [records, setRecords] = useState<SeoMetadata[]>(initialRecords);
  const [activeLocale, setActiveLocale] = useState<Locale>('en');
  const [editingPath, setEditingPath] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const canDelete = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN';

  const [form, setForm] = useState({
    title: '',
    description: '',
    og_title: '',
    og_description: '',
    og_image: '',
    canonical_url: '',
    robots: 'index, follow',
  });

  useEffect(() => {
    if (!editingPath) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditingPath(null);
        setModalError(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingPath]);

  const findRecord = (path: string, locale: Locale) =>
    records.find((r) => r.route_path === path && r.locale === locale);

  const openEditor = (path: string) => {
    const existing = findRecord(path, activeLocale);
    setEditingPath(path);
    setModalError(null);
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

  const closeEditor = () => {
    setEditingPath(null);
    setModalError(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPath) return;

    setSaving(true);
    setModalError(null);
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

      setNotice({
        type: 'success',
        msg: `SEO metadata saved for ${editingPath} (${activeLocale.toUpperCase()}) and revalidated across all locales.`,
      });
      setEditingPath(null);
      setModalError(null);
      router.refresh();
    } catch (err: any) {
      setModalError(err.message || 'Save failed. Please review your inputs and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (record: SeoMetadata) => {
    if (!canDelete) return;
    if (
      !window.confirm(
        `Delete custom SEO record for ${record.route_path} (${record.locale.toUpperCase()})? The page will revert to default fallback metadata.`
      )
    ) {
      return;
    }

    const key = `${record.route_path}:${record.locale}`;
    setDeletingKey(key);
    setNotice(null);
    setModalError(null);

    try {
      const res = await fetch(`/api/admin/seo?id=${encodeURIComponent(record.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete SEO record');

      setRecords((prev) => prev.filter((r) => r.id !== record.id));
      if (editingPath === record.route_path && activeLocale === record.locale) {
        setEditingPath(null);
      }
      setNotice({
        type: 'success',
        msg: `SEO metadata deleted for ${record.route_path} (${record.locale.toUpperCase()}).`,
      });
      router.refresh();
    } catch (err: any) {
      const msg = err.message || 'Delete failed.';
      if (editingPath) {
        setModalError(msg);
      } else {
        setNotice({ type: 'error', msg });
      }
    } finally {
      setDeletingKey(null);
    }
  };

  const rtlDir = activeLocale === 'ar' ? 'rtl' : 'ltr';
  const editingExistingRecord = editingPath ? findRecord(editingPath, activeLocale) : undefined;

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
            const isDeleting = deletingKey === `${r.path}:${activeLocale}`;

            return (
              <div
                key={r.path}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-khair-deepForest bg-khair-warmIvory px-2 py-0.5 rounded border border-khair-gold/30">
                      /{activeLocale}
                      {r.path === '/' ? '' : r.path}
                    </span>
                    {rec?.robots && (
                      <span className="font-mono text-[10px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                        {rec.robots}
                      </span>
                    )}
                  </div>
                  <h4
                    dir={rtlDir}
                    className="text-sm font-semibold text-gray-800 mt-1"
                  >
                    {rec?.title || `${r.label} (Not configured for ${activeLocale.toUpperCase()})`}
                  </h4>
                  <p
                    dir={rtlDir}
                    className="text-[11px] text-gray-500 line-clamp-1"
                  >
                    {rec?.description ||
                      'Click Edit SEO to configure localized title, description, OG tags, and canonical URL.'}
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-center flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditor(r.path)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-xl border border-khair-gold/30 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit SEO</span>
                  </button>

                  {canDelete && rec && (
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => handleDelete(rec)}
                      title="Delete SEO record"
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-xl border border-transparent hover:border-red-200 disabled:opacity-40 cursor-pointer"
                    >
                      {isDeleting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {editingPath && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={closeEditor}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto space-y-5 shadow-2xl border border-khair-gold/30"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-bold tracking-widest uppercase text-khair-botanical">
                  SEO EDITOR ({activeLocale.toUpperCase()})
                </span>
                <h3 className="font-serif text-xl font-bold text-khair-deepForest">
                  {editingPath}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeEditor}
                aria-label="Close modal"
                className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-gray-700">
                    Meta Title ({activeLocale.toUpperCase()}) *
                  </label>
                  <span className="text-[10px] text-gray-400">{form.title.length}/200</span>
                </div>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={200}
                  dir={rtlDir}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-gray-700">
                    Meta Description ({activeLocale.toUpperCase()}) *
                  </label>
                  <span className="text-[10px] text-gray-400">{form.description.length}/400</span>
                </div>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  maxLength={400}
                  dir={rtlDir}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    OG Title ({activeLocale.toUpperCase()})
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    dir={rtlDir}
                    value={form.og_title}
                    onChange={(e) => setForm({ ...form, og_title: e.target.value })}
                    placeholder="Defaults to Meta Title"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Robots Directive
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    dir="ltr"
                    value={form.robots}
                    onChange={(e) => setForm({ ...form, robots: e.target.value })}
                    placeholder="index, follow"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  OG Description ({activeLocale.toUpperCase()})
                </label>
                <textarea
                  rows={2}
                  maxLength={400}
                  dir={rtlDir}
                  value={form.og_description}
                  onChange={(e) => setForm({ ...form, og_description: e.target.value })}
                  placeholder="Social sharing preview summary (defaults to Meta Description)"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Canonical URL (optional, https://)
                </label>
                <input
                  type="url"
                  pattern="https://.*"
                  maxLength={500}
                  dir="ltr"
                  value={form.canonical_url}
                  onChange={(e) => setForm({ ...form, canonical_url: e.target.value })}
                  placeholder={`https://www.khairhealthcare.in/${activeLocale}${editingPath === '/' ? '' : editingPath}`}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none font-mono"
                />
              </div>

              <div className="p-4 rounded-2xl bg-khair-warmIvory/30 border border-khair-softBeige space-y-3">
                <ImageDropzone
                  value={form.og_image}
                  onChange={(url) => setForm({ ...form, og_image: url })}
                  folder="khair/seo"
                  label="Open Graph (Social Share) Image"
                  aspectRatio="banner"
                  hint="1200×630px landscape recommended"
                />
                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                    OG Image URL (https:// or /path)
                  </label>
                  <input
                    type="text"
                    maxLength={500}
                    dir="ltr"
                    value={form.og_image}
                    onChange={(e) => setForm({ ...form, og_image: e.target.value })}
                    placeholder="https://res.cloudinary.com/... or /images/hero/hero-ayurveda-still-life.jpg"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                <div>
                  {canDelete && editingExistingRecord && (
                    <button
                      type="button"
                      disabled={deletingKey === `${editingPath}:${activeLocale}`}
                      onClick={() => handleDelete(editingExistingRecord)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 disabled:opacity-50 rounded-xl cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Record</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={closeEditor}
                    className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen disabled:opacity-50 rounded-xl cursor-pointer"
                  >
                    {saving ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    <span>{saving ? 'Saving...' : 'Save SEO'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
