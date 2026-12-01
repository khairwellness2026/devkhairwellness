'use client';

import { useState, useEffect } from 'react';
import { GalleryImage, GalleryCategory, Locale } from '@/types';
import { Plus, Edit3, Trash2, Eye, EyeOff, Image as ImageIcon, Save, X, Globe, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import ImageDropzone from '@/components/admin/ImageDropzone';

interface Props {
  initialByLocale: Record<Locale, GalleryImage[]>;
  categories: GalleryCategory[];
  canDelete?: boolean;
}

export default function GalleryManagerClient({ initialByLocale, categories, canDelete = false }: Props) {
  const [byLocale, setByLocale] = useState<Record<Locale, GalleryImage[]>>(initialByLocale);
  const [editingImage, setEditingImage] = useState<GalleryImage | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [activeLang, setActiveLang] = useState<Locale>('en');
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: '',
    caption: '',
    alt_text: '',
    category_id: '',
    image_url: '',
    is_published: true,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditingImage(null);
        setIsCreating(false);
      }
    };
    if (editingImage) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingImage]);

  const images = byLocale.en;

  const startEdit = (img: GalleryImage, creating = false) => {
    setIsCreating(creating);
    setEditingImage(img);
    setActiveLang('en');
    setModalError(null);
    setForm({
      title: img.title || '',
      caption: img.caption || '',
      alt_text: img.alt_text || '',
      category_id: img.category_id || '',
      image_url: img.image_url || '',
      is_published: img.is_published !== false,
    });
  };

  const switchLanguage = (targetLocale: Locale) => {
    setActiveLang(targetLocale);
    if (!editingImage || isCreating) return;
    const match = byLocale[targetLocale]?.find((i) => i.id === editingImage.id);
    if (match) {
      setForm((prev) => ({
        ...prev,
        title: match.title || '',
        caption: match.caption || '',
        alt_text: match.alt_text || '',
      }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingImage) return;

    if (!form.image_url) {
      setModalError('Please upload or provide an image URL for the gallery item.');
      return;
    }

    setSaving(true);
    setSaveNotice(null);
    setErrorNotice(null);
    setModalError(null);

    const cat = categories.find((c) => c.id === form.category_id);

    try {
      const res = await fetch('/api/admin/content/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'gallery_image',
          payload: {
            id: isCreating ? undefined : editingImage.id,
            category_id: form.category_id || null,
            image_url: form.image_url,
            sort_order: editingImage.sort_order || images.length + 1,
            is_published: form.is_published,
            locale: activeLang,
            title: form.title.trim(),
            caption: form.caption.trim(),
            alt_text: form.alt_text.trim() || form.title.trim(),
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save gallery item');

      const realId = data.id || editingImage.id;
      const updated: GalleryImage = {
        ...editingImage,
        id: realId,
        title: form.title.trim(),
        caption: form.caption.trim(),
        alt_text: form.alt_text.trim() || form.title.trim(),
        category_id: form.category_id,
        category_name: cat?.name,
        image_url: form.image_url,
        is_published: form.is_published,
      };

      setByLocale((prev) => {
        const next = { ...prev };
        for (const loc of ['en', 'hi', 'ar'] as Locale[]) {
          const list = [...(next[loc] || [])];
          const idx = list.findIndex((i) => i.id === realId);
          if (idx >= 0) {
            list[idx] =
              loc === activeLang
                ? updated
                : {
                    ...list[idx],
                    category_id: updated.category_id,
                    category_name: updated.category_name,
                    image_url: updated.image_url,
                    is_published: updated.is_published,
                  };
          } else {
            list.unshift(updated);
          }
          next[loc] = list;
        }
        return next;
      });

      setSaveNotice(`Gallery photo "${updated.title}" (${activeLang.toUpperCase()}) saved.`);
      setEditingImage(null);
      setIsCreating(false);
    } catch (err: any) {
      setModalError(err.message || 'Error saving gallery image');
      setErrorNotice(err.message || 'Error saving gallery image');
    } finally {
      setSaving(false);
      setTimeout(() => setSaveNotice(null), 5000);
    }
  };

  const togglePublish = async (img: GalleryImage) => {
    const nextState = !img.is_published;
    const prev = byLocale;

    setByLocale((cur) => {
      const next = { ...cur };
      for (const loc of ['en', 'hi', 'ar'] as Locale[]) {
        next[loc] = next[loc].map((i) =>
          i.id === img.id ? { ...i, is_published: nextState } : i
        );
      }
      return next;
    });

    try {
      const res = await fetch('/api/admin/content/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'toggle_publish',
          payload: { entity: 'gallery_image', id: img.id, is_published: nextState },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Status update failed');
      setSaveNotice(`"${img.title}" is now ${nextState ? 'Published' : 'Hidden'}.`);
    } catch (err: any) {
      setByLocale(prev);
      setErrorNotice(err.message || 'Failed to update visibility.');
    }
  };

  const handleDelete = async (img: GalleryImage) => {
    if (!canDelete) return;
    if (!confirm(`Permanently delete gallery image "${img.title}"?`)) return;

    const prev = byLocale;
    setByLocale((cur) => ({
      en: cur.en.filter((i) => i.id !== img.id),
      hi: cur.hi.filter((i) => i.id !== img.id),
      ar: cur.ar.filter((i) => i.id !== img.id),
    }));

    try {
      const res = await fetch('/api/admin/content/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity: 'gallery_image', id: img.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      setSaveNotice(`Gallery photo "${img.title}" deleted.`);
    } catch (err: any) {
      setByLocale(prev);
      setErrorNotice(err.message || 'Could not delete gallery photo.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-4 rounded-3xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3">
          <ImageIcon className="w-5 h-5 text-khair-botanical" />
          <span className="font-serif text-lg font-bold text-khair-deepForest">
            Gallery Items ({images.length})
          </span>
        </div>

        <button
          type="button"
          onClick={() =>
            startEdit(
              {
                id: '',
                title: '',
                caption: '',
                alt_text: '',
                image_url: '',
                sort_order: images.length + 1,
                is_published: true,
              },
              true
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-xl shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Gallery Image</span>
        </button>
      </div>

      {saveNotice && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{saveNotice}</span>
        </div>
      )}

      {errorNotice && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {images.map((img) => (
          <div
            key={img.id}
            className={`group bg-white rounded-3xl overflow-hidden border shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
              img.is_published ? 'border-gray-200' : 'border-amber-200'
            }`}
          >
            <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
              {img.image_url ? (
                <img
                  src={img.image_url}
                  alt={img.alt_text}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-300">
                  <ImageIcon className="w-10 h-10" />
                </div>
              )}
              {img.category_name && (
                <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-bold rounded-full bg-black/60 text-white backdrop-blur-sm">
                  {img.category_name}
                </span>
              )}
            </div>

            <div className="p-4 flex-grow flex flex-col justify-between space-y-3">
              <div>
                <h4 className="font-serif text-base font-bold text-khair-deepForest leading-snug line-clamp-1">
                  {img.title}
                </h4>
                {img.caption && (
                  <p className="text-xs text-gray-500 line-clamp-2 mt-1">{img.caption}</p>
                )}
              </div>

              <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => togglePublish(img)}
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer ${
                    img.is_published ? 'text-emerald-600' : 'text-gray-400'
                  }`}
                >
                  {img.is_published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{img.is_published ? 'Published' : 'Hidden'}</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => startEdit(img, false)}
                    className="p-1.5 text-gray-400 hover:text-khair-deepForest hover:bg-gray-100 rounded-lg cursor-pointer"
                    title="Edit & localize"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(img)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                      title="Delete image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editingImage && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => {
            setEditingImage(null);
            setIsCreating(false);
          }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl border border-khair-gold/30"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-bold tracking-widest uppercase text-khair-botanical">
                  GALLERY CMS
                </span>
                <h3 className="font-serif text-xl font-bold text-khair-deepForest">
                  {isCreating ? 'Add Gallery Image' : 'Edit Gallery Image'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingImage(null);
                  setIsCreating(false);
                }}
                className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!isCreating && (
              <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                <Globe className="w-4 h-4 text-khair-goldDark" />
                {(['en', 'hi', 'ar'] as Locale[]).map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => switchLanguage(loc)}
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
            )}

            {modalError && (
              <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="bg-khair-warmIvory/30 p-4 rounded-2xl border border-khair-softBeige/80">
                <ImageDropzone
                  value={form.image_url}
                  onChange={(url) => setForm({ ...form, image_url: url })}
                  folder="khair/gallery"
                  label="Gallery Photo *"
                  aspectRatio="landscape"
                  hint="Drag & drop high-res facility, treatment or activity photo"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Photo Title ({activeLang.toUpperCase()}) *
                </label>
                <input
                  type="text"
                  required
                  dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Category</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Alt Text ({activeLang.toUpperCase()}) *
                  </label>
                  <input
                    type="text"
                    required
                    dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                    value={form.alt_text}
                    onChange={(e) => setForm({ ...form, alt_text: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Caption ({activeLang.toUpperCase()})
                </label>
                <textarea
                  rows={2}
                  dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                  value={form.caption}
                  onChange={(e) => setForm({ ...form, caption: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="gal-pub-check"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                  className="rounded text-khair-deepForest focus:ring-khair-gold"
                />
                <label htmlFor="gal-pub-check" className="text-xs font-semibold text-gray-700">
                  Published in public gallery
                </label>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingImage(null);
                    setIsCreating(false);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen disabled:opacity-50 rounded-xl shadow-sm cursor-pointer"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{saving ? 'Saving...' : 'Save Gallery Photo'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
