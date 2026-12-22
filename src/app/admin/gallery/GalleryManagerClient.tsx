'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { GalleryImage, GalleryCategory, Locale } from '@/types';
import {
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Save,
  X,
  Globe,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Search,
  Tags,
} from 'lucide-react';
import ImageDropzone from '@/components/admin/ImageDropzone';

interface Props {
  initialByLocale: Record<Locale, GalleryImage[]>;
  initialCategoriesByLocale: Record<Locale, GalleryCategory[]>;
  canDelete?: boolean;
}

interface GalleryFormState {
  title: string;
  caption: string;
  alt_text: string;
  category_id: string;
  image_url: string;
  cloudinary_public_id: string;
  sort_order: number;
  is_published: boolean;
}

const EMPTY_FORM: GalleryFormState = {
  title: '',
  caption: '',
  alt_text: '',
  category_id: '',
  image_url: '',
  cloudinary_public_id: '',
  sort_order: 1,
  is_published: true,
};

interface CategoryFormState {
  id: string;
  slug: string;
  sort_order: number;
  en: string;
  hi: string;
  ar: string;
}

const EMPTY_CAT_FORM: CategoryFormState = {
  id: '',
  slug: '',
  sort_order: 1,
  en: '',
  hi: '',
  ar: '',
};

function sortByOrder<T extends { sort_order: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function GalleryManagerClient({
  initialByLocale,
  initialCategoriesByLocale,
  canDelete = false,
}: Props) {
  const router = useRouter();
  const [byLocale, setByLocale] = useState<Record<Locale, GalleryImage[]>>(initialByLocale);
  const [categoriesByLocale, setCategoriesByLocale] =
    useState<Record<Locale, GalleryCategory[]>>(initialCategoriesByLocale);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [editingImage, setEditingImage] = useState<GalleryImage | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [activeLang, setActiveLang] = useState<Locale>('en');
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalSuccess, setModalSuccess] = useState<string | null>(null);

  const [form, setForm] = useState<GalleryFormState>(EMPTY_FORM);
  const [initialForm, setInitialForm] = useState<GalleryFormState>(EMPTY_FORM);

  // Category Manager Modal state
  const [showCatModal, setShowCatModal] = useState(false);
  const [catForm, setCatForm] = useState<CategoryFormState>(EMPTY_CAT_FORM);
  const [catSlugTouched, setCatSlugTouched] = useState(false);
  const [savingCat, setSavingCat] = useState(false);
  const [deletingCatId, setDeletingCatId] = useState<string | null>(null);
  const [catError, setCatError] = useState<string | null>(null);
  const [catNotice, setCatNotice] = useState<string | null>(null);

  const isDirty = Boolean(editingImage) && JSON.stringify(form) !== JSON.stringify(initialForm);
  const isDirtyRef = useRef(isDirty);
  isDirtyRef.current = isDirty;

  const requestCloseImageModal = () => {
    if (isDirtyRef.current && !confirm('You have unsaved changes. Discard them and close?')) {
      return;
    }
    setEditingImage(null);
    setIsCreating(false);
    setModalError(null);
    setModalSuccess(null);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editingImage) {
          requestCloseImageModal();
        } else if (showCatModal) {
          setShowCatModal(false);
        }
      }
    };
    if (editingImage || showCatModal) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingImage, showCatModal]);

  const images = byLocale.en;
  const categories = categoriesByLocale.en;

  const getCategoryForLocale = (categoryId: string, loc: Locale): GalleryCategory | undefined => {
    if (!categoryId) return undefined;
    const match = categoriesByLocale[loc]?.find((c) => c.id === categoryId);
    if (match && match.name) return match;
    return categoriesByLocale.en.find((c) => c.id === categoryId);
  };

  const startEdit = (img: GalleryImage, creating = false) => {
    setIsCreating(creating);
    setEditingImage(img);
    setActiveLang('en');
    setModalError(null);
    setModalSuccess(null);
    const nextForm: GalleryFormState = {
      title: img.title || '',
      caption: img.caption || '',
      alt_text: img.alt_text || '',
      category_id: img.category_id || '',
      image_url: img.image_url || '',
      cloudinary_public_id: img.cloudinary_public_id || '',
      sort_order: typeof img.sort_order === 'number' ? img.sort_order : images.length + 1,
      is_published: img.is_published !== false,
    };
    setForm(nextForm);
    setInitialForm(nextForm);
  };

  const switchLanguage = (targetLocale: Locale) => {
    if (targetLocale === activeLang || !editingImage || isCreating) return;
    if (
      isDirty &&
      !confirm('You have unsaved changes in the current language. Discard them and switch tabs?')
    ) {
      return;
    }
    setActiveLang(targetLocale);
    setModalError(null);
    setModalSuccess(null);
    const match = byLocale[targetLocale]?.find((i) => i.id === editingImage.id);
    const nextForm: GalleryFormState = {
      ...initialForm,
      title: match?.title || '',
      caption: match?.caption || '',
      alt_text: match?.alt_text || '',
    };
    setForm(nextForm);
    setInitialForm(nextForm);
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
    setModalSuccess(null);

    const wasCreating = isCreating;
    const parsedSortOrder = Math.max(0, Math.floor(Number(form.sort_order) || 0));

    try {
      const res = await fetch('/api/admin/content/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'gallery_image',
          payload: {
            id: wasCreating ? undefined : editingImage.id,
            category_id: form.category_id || null,
            image_url: form.image_url,
            cloudinary_public_id: form.cloudinary_public_id || null,
            sort_order: parsedSortOrder,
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
      const finalSortOrder = typeof data.sort_order === 'number' ? data.sort_order : parsedSortOrder;
      const activeCat = getCategoryForLocale(form.category_id, activeLang);

      const updated: GalleryImage = {
        ...editingImage,
        id: realId,
        title: form.title.trim(),
        caption: form.caption.trim(),
        alt_text: form.alt_text.trim() || form.title.trim(),
        category_id: form.category_id,
        category_slug: activeCat?.slug,
        category_name: activeCat?.name,
        image_url: form.image_url,
        cloudinary_public_id: form.cloudinary_public_id || undefined,
        sort_order: finalSortOrder,
        is_published: form.is_published,
      };

      setByLocale((prev) => {
        const next = { ...prev };
        for (const loc of ['en', 'hi', 'ar'] as Locale[]) {
          const list = [...(next[loc] || [])];
          const idx = list.findIndex((i) => i.id === realId);
          const locCat = getCategoryForLocale(form.category_id, loc);
          if (idx >= 0) {
            list[idx] =
              loc === activeLang
                ? updated
                : {
                    ...list[idx],
                    category_id: updated.category_id,
                    category_slug: locCat?.slug,
                    category_name: locCat?.name,
                    image_url: updated.image_url,
                    cloudinary_public_id: updated.cloudinary_public_id,
                    sort_order: updated.sort_order,
                    is_published: updated.is_published,
                  };
          } else if (loc === activeLang) {
            list.push(updated);
          } else {
            // Do NOT clone English copy into HI/AR on create
            list.push({
              id: realId,
              category_id: updated.category_id,
              category_slug: locCat?.slug,
              category_name: locCat?.name,
              image_url: updated.image_url,
              cloudinary_public_id: updated.cloudinary_public_id,
              sort_order: updated.sort_order,
              is_published: updated.is_published,
              title: '',
              caption: '',
              alt_text: '',
            });
          }
          next[loc] = sortByOrder(list);
        }
        return next;
      });

      const savedSnapshot: GalleryFormState = {
        ...form,
        title: updated.title,
        caption: updated.caption || '',
        alt_text: updated.alt_text,
        sort_order: finalSortOrder,
      };
      setForm(savedSnapshot);
      setInitialForm(savedSnapshot);

      router.refresh();

      if (wasCreating) {
        setIsCreating(false);
        setEditingImage(updated);
        setModalSuccess(
          `Gallery photo "${updated.title}" created! Switch to हिन्दी (hi) or العربية (ar) tabs above to add translations, or close this dialog.`
        );
        setSaveNotice(`Gallery photo "${updated.title}" created.`);
      } else {
        setSaveNotice(`Gallery photo "${updated.title}" (${activeLang.toUpperCase()}) saved.`);
        setEditingImage(null);
        setIsCreating(false);
      }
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
      router.refresh();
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
      router.refresh();
    } catch (err: any) {
      setByLocale(prev);
      setErrorNotice(err.message || 'Could not delete gallery photo.');
    }
  };

  // --- Gallery Category CRUD handlers ---
  const nextCatSortOrder =
    categories.reduce((max, c) => Math.max(max, c.sort_order ?? 0), 0) + 1;

  const openCategoryManager = () => {
    setCatForm({ ...EMPTY_CAT_FORM, sort_order: nextCatSortOrder });
    setCatSlugTouched(false);
    setCatError(null);
    setCatNotice(null);
    setShowCatModal(true);
  };

  const startEditCategory = (cat: GalleryCategory) => {
    const hiName = categoriesByLocale.hi.find((c) => c.id === cat.id)?.name || '';
    const arName = categoriesByLocale.ar.find((c) => c.id === cat.id)?.name || '';
    setCatForm({
      id: cat.id,
      slug: cat.slug,
      sort_order: cat.sort_order ?? 0,
      en: cat.name,
      hi: hiName,
      ar: arName,
    });
    setCatSlugTouched(true);
    setCatError(null);
    setCatNotice(null);
  };

  const resetCatForm = () => {
    setCatForm({ ...EMPTY_CAT_FORM, sort_order: nextCatSortOrder });
    setCatSlugTouched(false);
    setCatError(null);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCat(true);
    setCatError(null);
    setCatNotice(null);

    const isUpdating = Boolean(catForm.id);
    const parsedOrder = Math.max(0, Math.floor(Number(catForm.sort_order) || 0));

    try {
      const res = await fetch('/api/admin/gallery-categories', {
        method: isUpdating ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(isUpdating ? { id: catForm.id } : {}),
          slug: catForm.slug.trim(),
          sort_order: parsedOrder,
          names: {
            en: catForm.en.trim(),
            hi: catForm.hi.trim(),
            ar: catForm.ar.trim(),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save category');

      const savedCat = data.category as {
        id: string;
        slug: string;
        sort_order: number;
        names: { en: string; hi: string; ar: string };
      };

      setCategoriesByLocale((prev) => {
        const next = { ...prev };
        for (const loc of ['en', 'hi', 'ar'] as Locale[]) {
          const entry: GalleryCategory = {
            id: savedCat.id,
            slug: savedCat.slug,
            sort_order: savedCat.sort_order,
            name: savedCat.names[loc] || '',
          };
          const list = [...(next[loc] || [])];
          const idx = list.findIndex((c) => c.id === savedCat.id);
          if (idx >= 0) list[idx] = entry;
          else list.push(entry);
          next[loc] = sortByOrder(list);
        }
        return next;
      });

      // Keep gallery images' displayed category names synced
      setByLocale((prev) => {
        const next = { ...prev };
        for (const loc of ['en', 'hi', 'ar'] as Locale[]) {
          const displayName = savedCat.names[loc] || savedCat.names.en;
          next[loc] = next[loc].map((img) =>
            img.category_id === savedCat.id
              ? { ...img, category_slug: savedCat.slug, category_name: displayName }
              : img
          );
        }
        return next;
      });

      setCatNotice(
        isUpdating
          ? `Category "${savedCat.names.en}" updated.`
          : `Category "${savedCat.names.en}" created.`
      );
      setCatForm({
        ...EMPTY_CAT_FORM,
        sort_order: savedCat.sort_order + 1,
      });
      setCatSlugTouched(false);
      router.refresh();
    } catch (err: any) {
      setCatError(err.message || 'Could not save category.');
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (cat: GalleryCategory) => {
    if (!canDelete) return;
    const assignedCount = images.filter((i) => i.category_id === cat.id).length;
    const msg =
      assignedCount > 0
        ? `Delete category "${cat.name}"? ${assignedCount} photo${
            assignedCount === 1 ? '' : 's'
          } assigned to it will become uncategorized (photos themselves will not be deleted).`
        : `Delete category "${cat.name}"? Any photos assigned to it will become uncategorized.`;
    if (!confirm(msg)) return;

    setDeletingCatId(cat.id);
    setCatError(null);
    setCatNotice(null);

    try {
      const res = await fetch('/api/admin/gallery-categories', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: cat.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete category');

      setCategoriesByLocale((prev) => ({
        en: prev.en.filter((c) => c.id !== cat.id),
        hi: prev.hi.filter((c) => c.id !== cat.id),
        ar: prev.ar.filter((c) => c.id !== cat.id),
      }));

      setByLocale((prev) => {
        const next = { ...prev };
        for (const loc of ['en', 'hi', 'ar'] as Locale[]) {
          next[loc] = next[loc].map((img) =>
            img.category_id === cat.id
              ? { ...img, category_id: '', category_slug: undefined, category_name: undefined }
              : img
          );
        }
        return next;
      });

      if (categoryFilter === cat.id) setCategoryFilter('all');
      if (catForm.id === cat.id) resetCatForm();

      setCatNotice(`Category "${cat.name}" deleted.`);
      router.refresh();
    } catch (err: any) {
      setCatError(err.message || 'Could not delete category.');
    } finally {
      setDeletingCatId(null);
    }
  };

  const nextDefaultOrder = images.reduce((max, i) => Math.max(max, i.sort_order ?? 0), 0) + 1;

  const searchLower = search.trim().toLowerCase();
  const filteredImages = images.filter((img) => {
    const matchesCategory =
      categoryFilter === 'all'
        ? true
        : categoryFilter === 'uncategorized'
        ? !img.category_id
        : img.category_id === categoryFilter;
    const matchesSearch =
      !searchLower ||
      img.title.toLowerCase().includes(searchLower) ||
      (img.caption && img.caption.toLowerCase().includes(searchLower)) ||
      (img.alt_text && img.alt_text.toLowerCase().includes(searchLower)) ||
      (img.category_name && img.category_name.toLowerCase().includes(searchLower));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-3xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ImageIcon className="w-5 h-5 text-khair-botanical" />
            <span className="font-serif text-lg font-bold text-khair-deepForest">
              Gallery Items ({filteredImages.length}
              {filteredImages.length !== images.length ? ` of ${images.length}` : ''})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openCategoryManager}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-xl border border-khair-gold/40 transition-colors cursor-pointer"
            >
              <Tags className="w-4 h-4" />
              <span>Manage Categories ({categories.length})</span>
            </button>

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
                    cloudinary_public_id: '',
                    sort_order: nextDefaultOrder,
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
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 border-t border-gray-100">
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              placeholder="Search title, caption, alt text..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-3.5 py-2 pl-9 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
            />
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by gallery category"
            className="px-3.5 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
          >
            <option value="all">All Categories</option>
            <option value="uncategorized">Uncategorized</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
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

      {filteredImages.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredImages.map((img) => (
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
                <span className="absolute top-3 right-3 px-2 py-0.5 text-[10px] font-mono font-bold rounded-full bg-white/90 text-khair-deepForest shadow-sm">
                  #{img.sort_order}
                </span>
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
                    {img.is_published ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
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
      ) : (
        <div className="py-16 text-center bg-white rounded-3xl border border-gray-200 p-8 space-y-2">
          <ImageIcon className="w-8 h-8 text-gray-300 mx-auto" />
          <p className="text-xs text-gray-500">
            No gallery items match the current search or category filter.
          </p>
        </div>
      )}

      {/* Gallery Image Create/Edit Modal */}
      {editingImage && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={requestCloseImageModal}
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
                onClick={requestCloseImageModal}
                aria-label="Close modal"
                className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!isCreating && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2">
                <div className="flex items-center gap-2">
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
                {isDirty && (
                  <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                    Unsaved changes
                  </span>
                )}
              </div>
            )}

            {modalSuccess && (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{modalSuccess}</span>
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
                  onChange={(url) => setForm((prev) => ({ ...prev, image_url: url }))}
                  onUploadMeta={(meta) =>
                    setForm((prev) => ({
                      ...prev,
                      cloudinary_public_id: meta?.public_id || '',
                    }))
                  }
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
                    <option value="">Uncategorized</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Sort Order (ascending)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    required
                    value={form.sort_order}
                    onChange={(e) =>
                      setForm({ ...form, sort_order: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                  />
                </div>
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
                  onClick={requestCloseImageModal}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen disabled:opacity-50 rounded-xl shadow-sm cursor-pointer"
                >
                  {saving ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {saving
                      ? 'Saving...'
                      : isCreating
                      ? 'Create Gallery Photo'
                      : `Save (${activeLang.toUpperCase()})`}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Gallery Categories Modal */}
      {showCatModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowCatModal(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl border border-khair-gold/30"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-bold tracking-widest uppercase text-khair-botanical">
                  GALLERY CATEGORIES
                </span>
                <h3 className="font-serif text-xl font-bold text-khair-deepForest">
                  Manage Gallery Categories
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCatModal(false)}
                aria-label="Close categories modal"
                className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {catNotice && (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{catNotice}</span>
              </div>
            )}

            {catError && (
              <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{catError}</span>
              </div>
            )}

            <form
              onSubmit={handleSaveCategory}
              className="p-4 rounded-2xl bg-khair-warmIvory/40 border border-khair-softBeige space-y-4"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-khair-deepForest">
                  {catForm.id ? 'Edit Category' : 'Add New Category'}
                </h4>
                {catForm.id && (
                  <button
                    type="button"
                    onClick={resetCatForm}
                    className="text-[11px] font-semibold text-gray-500 hover:text-gray-700 cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Name (EN) *
                  </label>
                  <input
                    type="text"
                    required
                    value={catForm.en}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCatForm((prev) => ({
                        ...prev,
                        en: val,
                        slug: !catSlugTouched ? slugify(val) : prev.slug,
                      }));
                    }}
                    placeholder="e.g. Treatment Rooms"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Name (HI)
                  </label>
                  <input
                    type="text"
                    value={catForm.hi}
                    onChange={(e) => setCatForm({ ...catForm, hi: e.target.value })}
                    placeholder="हिन्दी नाम"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Name (AR)
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={catForm.ar}
                    onChange={(e) => setCatForm({ ...catForm, ar: e.target.value })}
                    placeholder="الاسم بالعربية"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    required
                    pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
                    title="Lowercase letters, numbers, and single hyphens only"
                    value={catForm.slug}
                    onChange={(e) => {
                      setCatSlugTouched(true);
                      setCatForm({ ...catForm, slug: e.target.value.toLowerCase() });
                    }}
                    placeholder="treatment-rooms"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    required
                    value={catForm.sort_order}
                    onChange={(e) =>
                      setCatForm({
                        ...catForm,
                        sort_order: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingCat}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen disabled:opacity-50 rounded-xl cursor-pointer"
                >
                  {savingCat ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  <span>{catForm.id ? 'Update Category' : 'Add Category'}</span>
                </button>
              </div>
            </form>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Existing Categories ({categories.length})
              </h4>

              {categories.length > 0 ? (
                <div className="divide-y divide-gray-100 border border-gray-200 rounded-2xl overflow-hidden">
                  {categories.map((cat) => {
                    const hi = categoriesByLocale.hi.find((c) => c.id === cat.id)?.name;
                    const ar = categoriesByLocale.ar.find((c) => c.id === cat.id)?.name;
                    const photoCount = images.filter((i) => i.category_id === cat.id).length;

                    return (
                      <div
                        key={cat.id}
                        className="p-3.5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[10px] font-bold text-khair-deepForest bg-khair-warmIvory px-1.5 py-0.5 rounded border border-khair-gold/30">
                              #{cat.sort_order}
                            </span>
                            <span className="font-bold text-gray-900">{cat.name}</span>
                            <span className="font-mono text-[10px] text-gray-400">/{cat.slug}</span>
                            <span className="text-[10px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                              {photoCount} photo{photoCount === 1 ? '' : 's'}
                            </span>
                          </div>
                          <div className="text-[11px] text-gray-500 flex flex-wrap gap-3">
                            <span>HI: {hi || '—'}</span>
                            <span>AR: {ar || '—'}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditCategory(cat)}
                            className="px-2.5 py-1 text-[11px] font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-lg border border-khair-gold/30 cursor-pointer"
                          >
                            Edit
                          </button>
                          {canDelete && (
                            <button
                              type="button"
                              disabled={deletingCatId === cat.id}
                              onClick={() => handleDeleteCategory(cat)}
                              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg cursor-pointer disabled:opacity-40"
                              title="Delete category"
                              aria-label={`Delete category ${cat.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-gray-400 py-4 text-center">
                  No gallery categories created yet.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
