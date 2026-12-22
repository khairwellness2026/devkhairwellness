'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Department, DEPARTMENT_ICONS, Locale } from '@/types';
import {
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Building2,
  Save,
  X,
  Globe,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import ImageDropzone from '@/components/admin/ImageDropzone';

interface Props {
  initialByLocale: Record<Locale, Department[]>;
  canDelete?: boolean;
}

interface DepartmentFormState {
  name: string;
  slug: string;
  short_description: string;
  full_description: string;
  meta_title: string;
  meta_description: string;
  featured_image: string;
  hero_banner_url: string;
  hero_mobile_banner_url: string;
  icon: string;
  sort_order: number;
  is_published: boolean;
}

const EMPTY_FORM: DepartmentFormState = {
  name: '',
  slug: '',
  short_description: '',
  full_description: '',
  meta_title: '',
  meta_description: '',
  featured_image: '',
  hero_banner_url: '',
  hero_mobile_banner_url: '',
  icon: 'Leaf',
  sort_order: 1,
  is_published: true,
};

function sortByOrder<T extends { sort_order: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

export default function DepartmentsManagerClient({ initialByLocale, canDelete = false }: Props) {
  const router = useRouter();
  const [byLocale, setByLocale] = useState<Record<Locale, Department[]>>(initialByLocale);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [activeLang, setActiveLang] = useState<Locale>('en');
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalSuccess, setModalSuccess] = useState<string | null>(null);

  const [form, setForm] = useState<DepartmentFormState>(EMPTY_FORM);
  const [initialForm, setInitialForm] = useState<DepartmentFormState>(EMPTY_FORM);

  const isDirty = Boolean(editingDept) && JSON.stringify(form) !== JSON.stringify(initialForm);
  const isDirtyRef = useRef(isDirty);
  isDirtyRef.current = isDirty;

  const requestCloseModal = () => {
    if (isDirtyRef.current && !confirm('You have unsaved changes. Discard them and close?')) {
      return;
    }
    setEditingDept(null);
    setIsCreating(false);
    setModalError(null);
    setModalSuccess(null);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        requestCloseModal();
      }
    };
    if (editingDept) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingDept]);

  const departments = byLocale.en;

  const startEdit = (dept: Department, creating = false) => {
    setIsCreating(creating);
    setEditingDept(dept);
    setActiveLang('en');
    setModalError(null);
    setModalSuccess(null);
    const nextForm: DepartmentFormState = {
      name: dept.name || '',
      slug: dept.slug || '',
      short_description: dept.short_description || '',
      full_description: dept.full_description || '',
      meta_title: dept.meta_title || '',
      meta_description: dept.meta_description || '',
      featured_image: dept.featured_image || '',
      hero_banner_url: dept.hero_banner_url || '',
      hero_mobile_banner_url: dept.hero_mobile_banner_url || '',
      icon: DEPARTMENT_ICONS.includes(dept.icon as any) ? dept.icon : 'Leaf',
      sort_order: typeof dept.sort_order === 'number' ? dept.sort_order : departments.length + 1,
      is_published: dept.is_published !== false,
    };
    setForm(nextForm);
    setInitialForm(nextForm);
  };

  const switchLanguage = (targetLocale: Locale) => {
    if (targetLocale === activeLang || !editingDept || isCreating) return;
    if (
      isDirty &&
      !confirm('You have unsaved changes in the current language. Discard them and switch tabs?')
    ) {
      return;
    }
    setActiveLang(targetLocale);
    setModalError(null);
    setModalSuccess(null);
    const match = byLocale[targetLocale]?.find((d) => d.id === editingDept.id);
    const nextForm: DepartmentFormState = {
      ...initialForm,
      name: match?.name || '',
      short_description: match?.short_description || '',
      full_description: match?.full_description || '',
      meta_title: match?.meta_title || '',
      meta_description: match?.meta_description || '',
    };
    setForm(nextForm);
    setInitialForm(nextForm);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDept) return;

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
          type: 'department',
          payload: {
            id: wasCreating ? undefined : editingDept.id,
            slug: form.slug.trim(),
            featured_image: form.featured_image,
            icon: form.icon,
            sort_order: parsedSortOrder,
            is_published: form.is_published,
            hero_banner_url: form.hero_banner_url || null,
            hero_mobile_banner_url: form.hero_mobile_banner_url || null,
            locale: activeLang,
            name: form.name.trim(),
            short_description: form.short_description.trim(),
            full_description: form.full_description.trim(),
            meta_title: form.meta_title.trim() || null,
            meta_description: form.meta_description.trim() || null,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update department');

      const realId = data.id || editingDept.id;
      const finalSortOrder = typeof data.sort_order === 'number' ? data.sort_order : parsedSortOrder;

      const updatedRecord: Department = {
        ...editingDept,
        id: realId,
        slug: form.slug.trim(),
        name: form.name.trim(),
        short_description: form.short_description.trim(),
        full_description: form.full_description.trim(),
        meta_title: form.meta_title.trim(),
        meta_description: form.meta_description.trim(),
        featured_image: form.featured_image,
        hero_banner_url: form.hero_banner_url,
        hero_mobile_banner_url: form.hero_mobile_banner_url,
        icon: form.icon,
        sort_order: finalSortOrder,
        is_published: form.is_published,
      };

      setByLocale((prev) => {
        const next = { ...prev };
        for (const loc of ['en', 'hi', 'ar'] as Locale[]) {
          const list = [...(next[loc] || [])];
          const idx = list.findIndex((d) => d.id === realId);
          if (idx >= 0) {
            list[idx] =
              loc === activeLang
                ? updatedRecord
                : {
                    ...list[idx],
                    slug: updatedRecord.slug,
                    icon: updatedRecord.icon,
                    sort_order: updatedRecord.sort_order,
                    featured_image: updatedRecord.featured_image,
                    hero_banner_url: updatedRecord.hero_banner_url,
                    hero_mobile_banner_url: updatedRecord.hero_mobile_banner_url,
                    is_published: updatedRecord.is_published,
                  };
          } else if (loc === activeLang) {
            list.push(updatedRecord);
          } else {
            // Do NOT clone English copy into HI/AR on create
            list.push({
              id: realId,
              slug: updatedRecord.slug,
              icon: updatedRecord.icon,
              sort_order: updatedRecord.sort_order,
              featured_image: updatedRecord.featured_image,
              hero_banner_url: updatedRecord.hero_banner_url,
              hero_mobile_banner_url: updatedRecord.hero_mobile_banner_url,
              is_published: updatedRecord.is_published,
              name: '',
              short_description: '',
              full_description: '',
              treatments: [],
              meta_title: '',
              meta_description: '',
            });
          }
          next[loc] = sortByOrder(list);
        }
        return next;
      });

      const savedSnapshot: DepartmentFormState = {
        ...form,
        slug: updatedRecord.slug,
        name: updatedRecord.name,
        short_description: updatedRecord.short_description,
        full_description: updatedRecord.full_description,
        meta_title: updatedRecord.meta_title || '',
        meta_description: updatedRecord.meta_description || '',
        sort_order: finalSortOrder,
      };
      setForm(savedSnapshot);
      setInitialForm(savedSnapshot);

      router.refresh();

      if (wasCreating) {
        setIsCreating(false);
        setEditingDept(updatedRecord);
        setModalSuccess(
          `Department "${updatedRecord.name}" created! Switch to हिन्दी (hi) or العربية (ar) tabs above to add translations, or close this dialog.`
        );
        setSaveNotice(`Department "${updatedRecord.name}" created.`);
      } else {
        setSaveNotice(`Department "${updatedRecord.name}" (${activeLang.toUpperCase()}) saved.`);
        setEditingDept(null);
        setIsCreating(false);
      }
    } catch (err: any) {
      setModalError(err.message || 'Error updating department');
      setErrorNotice(err.message || 'Error updating department');
    } finally {
      setSaving(false);
      setTimeout(() => setSaveNotice(null), 5000);
    }
  };

  const togglePublish = async (dept: Department) => {
    const nextState = !dept.is_published;
    const prev = byLocale;

    setByLocale((cur) => {
      const next = { ...cur };
      for (const loc of ['en', 'hi', 'ar'] as Locale[]) {
        next[loc] = next[loc].map((d) =>
          d.id === dept.id ? { ...d, is_published: nextState } : d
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
          payload: { entity: 'department', id: dept.id, is_published: nextState },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to toggle publication state');
      setSaveNotice(`"${dept.name}" is now ${nextState ? 'Published' : 'Draft'}.`);
      router.refresh();
    } catch (err: any) {
      setByLocale(prev);
      setErrorNotice(err.message || 'Could not update publish status.');
    }
  };

  const handleDelete = async (dept: Department) => {
    if (!canDelete) return;
    if (!confirm(`Permanently delete department "${dept.name}"?`)) return;

    const prev = byLocale;
    setByLocale((cur) => ({
      en: cur.en.filter((d) => d.id !== dept.id),
      hi: cur.hi.filter((d) => d.id !== dept.id),
      ar: cur.ar.filter((d) => d.id !== dept.id),
    }));

    try {
      const res = await fetch('/api/admin/content/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity: 'department', id: dept.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      setSaveNotice(`Department "${dept.name}" deleted.`);
      router.refresh();
    } catch (err: any) {
      setByLocale(prev);
      setErrorNotice(err.message || 'Could not delete department.');
    }
  };

  const nextDefaultOrder =
    departments.reduce((max, d) => Math.max(max, d.sort_order ?? 0), 0) + 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-4 rounded-3xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3">
          <Building2 className="w-5 h-5 text-khair-botanical" />
          <span className="font-serif text-lg font-bold text-khair-deepForest">
            Clinical Departments ({departments.length})
          </span>
        </div>

        <button
          type="button"
          onClick={() =>
            startEdit(
              {
                id: '',
                slug: '',
                name: '',
                short_description: '',
                full_description: '',
                treatments: [],
                meta_title: '',
                meta_description: '',
                icon: 'Leaf',
                featured_image: '',
                sort_order: nextDefaultOrder,
                is_published: true,
              },
              true
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-xl shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Department</span>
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map((dept) => (
          <div
            key={dept.id}
            className={`bg-white rounded-3xl p-6 border shadow-sm transition-all flex flex-col justify-between ${
              dept.is_published ? 'border-gray-200' : 'border-amber-200 bg-amber-50/20'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-mono text-[10px] font-bold text-khair-deepForest bg-khair-warmIvory px-2 py-0.5 rounded border border-khair-gold/30">
                    #{dept.sort_order}
                  </span>
                  <span className="font-mono text-[10px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded truncate">
                    {dept.slug}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => togglePublish(dept)}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 cursor-pointer flex-shrink-0 ${
                    dept.is_published ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {dept.is_published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  <span>{dept.is_published ? 'Published' : 'Draft'}</span>
                </button>
              </div>

              <h3 className="font-serif text-lg font-bold text-khair-deepForest mb-1">{dept.name}</h3>
              <p className="text-xs text-gray-600 line-clamp-2 mb-3 leading-relaxed">
                {dept.short_description}
              </p>

              <div className="flex flex-wrap items-center gap-2 text-[10px] text-gray-500">
                <span className="px-2 py-0.5 rounded-md bg-gray-50 border border-gray-200 font-medium">
                  Icon: {dept.icon || 'Leaf'}
                </span>
                {dept.meta_title && (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 font-medium">
                    SEO Meta Set
                  </span>
                )}
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => startEdit(dept, false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-lg border border-khair-gold/30 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit &amp; Localize</span>
              </button>

              {canDelete && (
                <button
                  type="button"
                  onClick={() => handleDelete(dept)}
                  aria-label={`Delete ${dept.name}`}
                  className="p-1.5 text-gray-400 hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {editingDept && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={requestCloseModal}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl border border-khair-gold/30"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-bold tracking-widest uppercase text-khair-botanical">
                  DEPARTMENT CMS
                </span>
                <h3 className="font-serif text-xl font-bold text-khair-deepForest">
                  {isCreating
                    ? 'Add Clinical Department'
                    : `Edit Department: ${editingDept.name || form.name}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={requestCloseModal}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Department Name ({activeLang.toUpperCase()}) *
                  </label>
                  <input
                    type="text"
                    required
                    dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    required
                    pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
                    title="Lowercase letters, numbers, and single hyphens only"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase() })}
                    placeholder="e.g. ayurveda-treatments"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Department Icon
                  </label>
                  <select
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                  >
                    {DEPARTMENT_ICONS.map((iconName) => (
                      <option key={iconName} value={iconName}>
                        {iconName}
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

              <div className="bg-khair-warmIvory/30 p-4 rounded-2xl border border-khair-softBeige/80">
                <ImageDropzone
                  value={form.featured_image}
                  onChange={(url) => setForm({ ...form, featured_image: url })}
                  folder="khair/departments"
                  label="Department Photo"
                  aspectRatio="landscape"
                  hint="Drag & drop department facility or clinical therapy photo"
                />
              </div>

              <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-200/60 space-y-4">
                <span className="text-[10px] font-bold tracking-widest uppercase text-blue-700 block">
                  Department Page Hero Banners
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <ImageDropzone
                    value={form.hero_banner_url}
                    onChange={(url) => setForm({ ...form, hero_banner_url: url })}
                    folder="khair/departments/banners"
                    label="Desktop Hero Banner"
                    aspectRatio="landscape"
                  />
                  <ImageDropzone
                    value={form.hero_mobile_banner_url}
                    onChange={(url) => setForm({ ...form, hero_mobile_banner_url: url })}
                    folder="khair/departments/banners"
                    label="Mobile Hero Banner"
                    aspectRatio="portrait"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Short Description ({activeLang.toUpperCase()}) *
                </label>
                <textarea
                  rows={2}
                  required
                  dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                  value={form.short_description}
                  onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Full Clinical Description ({activeLang.toUpperCase()}) *
                </label>
                <textarea
                  rows={4}
                  required
                  dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                  value={form.full_description}
                  onChange={(e) => setForm({ ...form, full_description: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                />
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-3">
                <span className="text-[10px] font-bold tracking-widest uppercase text-gray-500 block">
                  SEO Metadata ({activeLang.toUpperCase()}) — Optional
                </span>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Meta Title ({activeLang.toUpperCase()})
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                    value={form.meta_title}
                    onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                    placeholder="Custom search engine page title"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Meta Description ({activeLang.toUpperCase()})
                  </label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                    value={form.meta_description}
                    onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                    placeholder="Concise search snippet description (150-160 characters recommended)"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="dept-pub-check"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                  className="rounded text-khair-deepForest focus:ring-khair-gold"
                />
                <label htmlFor="dept-pub-check" className="text-xs font-semibold text-gray-700">
                  Published on public website
                </label>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={requestCloseModal}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-xl shadow-sm cursor-pointer disabled:opacity-50"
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
                      ? 'Create Department'
                      : `Save (${activeLang.toUpperCase()})`}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
