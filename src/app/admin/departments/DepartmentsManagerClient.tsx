'use client';

import { useState, useEffect } from 'react';
import { Department, Locale } from '@/types';
import { Plus, Edit3, Trash2, Eye, EyeOff, Building2, Save, X, Globe, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import ImageDropzone from '@/components/admin/ImageDropzone';

interface Props {
  initialByLocale: Record<Locale, Department[]>;
  canDelete?: boolean;
}

export default function DepartmentsManagerClient({ initialByLocale, canDelete = false }: Props) {
  const [byLocale, setByLocale] = useState<Record<Locale, Department[]>>(initialByLocale);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [activeLang, setActiveLang] = useState<Locale>('en');
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    slug: '',
    short_description: '',
    full_description: '',
    treatmentsStr: '',
    featured_image: '',
    hero_banner_url: '',
    hero_mobile_banner_url: '',
    icon: 'Leaf',
    is_published: true,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditingDept(null);
        setIsCreating(false);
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
    setForm({
      name: dept.name || '',
      slug: dept.slug || '',
      short_description: dept.short_description || '',
      full_description: dept.full_description || '',
      treatmentsStr: Array.isArray(dept.treatments) ? dept.treatments.join('\n') : '',
      featured_image: dept.featured_image || '',
      hero_banner_url: dept.hero_banner_url || '',
      hero_mobile_banner_url: dept.hero_mobile_banner_url || '',
      icon: dept.icon || 'Leaf',
      is_published: dept.is_published !== false,
    });
  };

  const switchLanguage = (targetLocale: Locale) => {
    setActiveLang(targetLocale);
    if (!editingDept || isCreating) return;
    const match = byLocale[targetLocale]?.find((d) => d.id === editingDept.id);
    if (match) {
      setForm((prev) => ({
        ...prev,
        name: match.name || '',
        short_description: match.short_description || '',
        full_description: match.full_description || '',
        treatmentsStr: Array.isArray(match.treatments) ? match.treatments.join('\n') : '',
      }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDept) return;

    setSaving(true);
    setSaveNotice(null);
    setErrorNotice(null);
    setModalError(null);

    const treatments = form.treatmentsStr
      .split('\n')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      const res = await fetch('/api/admin/content/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'department',
          payload: {
            id: isCreating ? undefined : editingDept.id,
            slug: form.slug.trim(),
            featured_image: form.featured_image,
            icon: form.icon,
            is_published: form.is_published,
            hero_banner_url: form.hero_banner_url || null,
            hero_mobile_banner_url: form.hero_mobile_banner_url || null,
            locale: activeLang,
            name: form.name.trim(),
            short_description: form.short_description.trim(),
            full_description: form.full_description.trim(),
            treatments,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update department');

      const realId = data.id || editingDept.id;
      const updatedRecord: Department = {
        ...editingDept,
        id: realId,
        slug: form.slug.trim(),
        name: form.name.trim(),
        short_description: form.short_description.trim(),
        full_description: form.full_description.trim(),
        treatments,
        featured_image: form.featured_image,
        hero_banner_url: form.hero_banner_url,
        hero_mobile_banner_url: form.hero_mobile_banner_url,
        icon: form.icon,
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
                    featured_image: updatedRecord.featured_image,
                    hero_banner_url: updatedRecord.hero_banner_url,
                    hero_mobile_banner_url: updatedRecord.hero_mobile_banner_url,
                    is_published: updatedRecord.is_published,
                  };
          } else {
            list.push(updatedRecord);
          }
          next[loc] = list;
        }
        return next;
      });

      setSaveNotice(`Department "${updatedRecord.name}" (${activeLang.toUpperCase()}) saved.`);
      setEditingDept(null);
      setIsCreating(false);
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
    } catch (err: any) {
      setByLocale(prev);
      setErrorNotice(err.message || 'Could not delete department.');
    }
  };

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
                icon: 'Activity',
                featured_image: '',
                sort_order: departments.length + 1,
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
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[10px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                  {dept.slug}
                </span>
                <button
                  type="button"
                  onClick={() => togglePublish(dept)}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 cursor-pointer ${
                    dept.is_published ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {dept.is_published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  <span>{dept.is_published ? 'Published' : 'Draft'}</span>
                </button>
              </div>

              <h3 className="font-serif text-lg font-bold text-khair-deepForest mb-1">{dept.name}</h3>
              <p className="text-xs text-gray-600 line-clamp-2 mb-4 leading-relaxed">
                {dept.short_description}
              </p>

              <div className="text-[11px] text-gray-500 space-y-1">
                <span className="font-semibold block text-gray-700">
                  Treatments ({Array.isArray(dept.treatments) ? dept.treatments.length : 0}):
                </span>
                <p className="truncate text-gray-500">
                  {Array.isArray(dept.treatments) ? dept.treatments.join(', ') : ''}
                </p>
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
          onClick={() => {
            setEditingDept(null);
            setIsCreating(false);
          }}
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
                  {isCreating ? 'Add Clinical Department' : `Edit Department: ${editingDept.name}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingDept(null);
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
                  <label className="block text-xs font-semibold text-gray-700 mb-1">URL Slug *</label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="e.g. ayurveda-treatments"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none font-mono"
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

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Key Treatments &amp; Therapies (One per line)
                </label>
                <textarea
                  rows={3}
                  dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                  value={form.treatmentsStr}
                  onChange={(e) => setForm({ ...form, treatmentsStr: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none font-mono"
                />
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
                  onClick={() => {
                    setEditingDept(null);
                    setIsCreating(false);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-xl shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
