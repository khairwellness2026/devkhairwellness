'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Doctor, Department, Locale } from '@/types';
import {
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  User,
  Save,
  X,
  Globe,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import ImageDropzone from '@/components/admin/ImageDropzone';

interface Props {
  initialByLocale: Record<Locale, Doctor[]>;
  departments: Department[];
  departmentsByLocale?: Record<Locale, Department[]>;
  canDelete?: boolean;
}

interface DoctorFormState {
  name: string;
  slug: string;
  specialization: string;
  qualifications: string;
  experience_years: number;
  sort_order: number;
  department_id: string;
  photo_url: string;
  biography: string;
  is_published: boolean;
}

const EMPTY_FORM: DoctorFormState = {
  name: '',
  slug: '',
  specialization: '',
  qualifications: '',
  experience_years: 5,
  sort_order: 1,
  department_id: '',
  photo_url: '',
  biography: '',
  is_published: true,
};

function sortByOrder<T extends { sort_order: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

export default function DoctorsManagerClient({
  initialByLocale,
  departments,
  departmentsByLocale,
  canDelete = false,
}: Props) {
  const router = useRouter();
  const [byLocale, setByLocale] = useState<Record<Locale, Doctor[]>>(initialByLocale);
  const [editingDoc, setEditingDoc] = useState<Doctor | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [activeLang, setActiveLang] = useState<Locale>('en');
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalSuccess, setModalSuccess] = useState<string | null>(null);

  const [form, setForm] = useState<DoctorFormState>(EMPTY_FORM);
  const [initialForm, setInitialForm] = useState<DoctorFormState>(EMPTY_FORM);

  const isDirty = Boolean(editingDoc) && JSON.stringify(form) !== JSON.stringify(initialForm);
  const isDirtyRef = useRef(isDirty);
  isDirtyRef.current = isDirty;

  const requestCloseModal = () => {
    if (isDirtyRef.current && !confirm('You have unsaved changes. Discard them and close?')) {
      return;
    }
    setEditingDoc(null);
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
    if (editingDoc) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingDoc]);

  const doctors = byLocale.en;

  const getDeptNameForLocale = (deptId: string, loc: Locale): string => {
    if (!deptId) return '';
    const locDept = departmentsByLocale?.[loc]?.find((d) => d.id === deptId);
    if (locDept?.name) return locDept.name;
    return departments.find((d) => d.id === deptId)?.name || '';
  };

  const startEdit = (doc: Doctor, creating = false) => {
    setIsCreating(creating);
    setEditingDoc(doc);
    setActiveLang('en');
    setModalError(null);
    setModalSuccess(null);
    const nextForm: DoctorFormState = {
      name: doc.name || '',
      slug: doc.slug || '',
      specialization: doc.specialization || '',
      qualifications: doc.qualifications || '',
      experience_years: typeof doc.experience_years === 'number' ? doc.experience_years : 5,
      sort_order: typeof doc.sort_order === 'number' ? doc.sort_order : doctors.length + 1,
      department_id: doc.department_id || '',
      photo_url: doc.photo_url || '',
      biography: doc.biography || '',
      is_published: doc.is_published !== false,
    };
    setForm(nextForm);
    setInitialForm(nextForm);
  };

  const switchLanguage = (targetLocale: Locale) => {
    if (targetLocale === activeLang || !editingDoc || isCreating) return;
    if (
      isDirty &&
      !confirm('You have unsaved changes in the current language. Discard them and switch tabs?')
    ) {
      return;
    }
    setActiveLang(targetLocale);
    setModalError(null);
    setModalSuccess(null);
    const match = byLocale[targetLocale]?.find((d) => d.id === editingDoc.id);
    const nextForm: DoctorFormState = {
      ...initialForm,
      name: match?.name || '',
      specialization: match?.specialization || '',
      qualifications: match?.qualifications || '',
      biography: match?.biography || '',
    };
    setForm(nextForm);
    setInitialForm(nextForm);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;

    setSaving(true);
    setSaveNotice(null);
    setErrorNotice(null);
    setModalError(null);
    setModalSuccess(null);

    const wasCreating = isCreating;
    const parsedExp = Math.min(80, Math.max(0, Math.floor(Number(form.experience_years) || 0)));
    const parsedSortOrder = Math.max(0, Math.floor(Number(form.sort_order) || 0));

    try {
      const res = await fetch('/api/admin/content/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'doctor',
          payload: {
            id: wasCreating ? undefined : editingDoc.id,
            slug: form.slug.trim(),
            photo_url: form.photo_url,
            experience_years: parsedExp,
            sort_order: parsedSortOrder,
            department_id: form.department_id || null,
            is_published: form.is_published,
            locale: activeLang,
            name: form.name.trim(),
            specialization: form.specialization.trim(),
            qualifications: form.qualifications.trim(),
            biography: form.biography.trim(),
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update doctor profile');

      const realId = data.id || editingDoc.id;
      const finalSortOrder = typeof data.sort_order === 'number' ? data.sort_order : parsedSortOrder;

      const updated: Doctor = {
        ...editingDoc,
        id: realId,
        name: form.name.trim(),
        slug: form.slug.trim(),
        specialization: form.specialization.trim(),
        qualifications: form.qualifications.trim(),
        experience_years: parsedExp,
        sort_order: finalSortOrder,
        department_id: form.department_id,
        department_name: getDeptNameForLocale(form.department_id, activeLang),
        photo_url: form.photo_url,
        biography: form.biography.trim(),
        is_published: form.is_published,
      };

      setByLocale((prev) => {
        const next = { ...prev };
        for (const loc of ['en', 'hi', 'ar'] as Locale[]) {
          const list = [...(next[loc] || [])];
          const idx = list.findIndex((d) => d.id === realId);
          const locDeptName = getDeptNameForLocale(form.department_id, loc);
          if (idx >= 0) {
            list[idx] =
              loc === activeLang
                ? updated
                : {
                    ...list[idx],
                    slug: updated.slug,
                    photo_url: updated.photo_url,
                    experience_years: updated.experience_years,
                    sort_order: updated.sort_order,
                    department_id: updated.department_id,
                    department_name: locDeptName,
                    is_published: updated.is_published,
                  };
          } else if (loc === activeLang) {
            list.push(updated);
          } else {
            // Do NOT clone English copy into HI/AR on create
            list.push({
              id: realId,
              slug: updated.slug,
              photo_url: updated.photo_url,
              experience_years: updated.experience_years,
              sort_order: updated.sort_order,
              department_id: updated.department_id,
              department_name: locDeptName,
              is_published: updated.is_published,
              name: '',
              specialization: '',
              qualifications: '',
              biography: '',
            });
          }
          next[loc] = sortByOrder(list);
        }
        return next;
      });

      const savedSnapshot: DoctorFormState = {
        ...form,
        slug: updated.slug,
        name: updated.name,
        specialization: updated.specialization,
        qualifications: updated.qualifications,
        biography: updated.biography,
        experience_years: parsedExp,
        sort_order: finalSortOrder,
      };
      setForm(savedSnapshot);
      setInitialForm(savedSnapshot);

      router.refresh();

      if (wasCreating) {
        setIsCreating(false);
        setEditingDoc(updated);
        setModalSuccess(
          `Doctor "${updated.name}" created! Switch to हिन्दी (hi) or العربية (ar) tabs above to add translations, or close this dialog.`
        );
        setSaveNotice(`Doctor "${updated.name}" created.`);
      } else {
        setSaveNotice(`Doctor "${updated.name}" (${activeLang.toUpperCase()}) saved.`);
        setEditingDoc(null);
        setIsCreating(false);
      }
    } catch (err: any) {
      setModalError(err.message || 'Error saving doctor profile');
      setErrorNotice(err.message || 'Error saving doctor profile');
    } finally {
      setSaving(false);
      setTimeout(() => setSaveNotice(null), 5000);
    }
  };

  const togglePublish = async (doc: Doctor) => {
    const nextState = !doc.is_published;
    const prev = byLocale;

    setByLocale((cur) => {
      const next = { ...cur };
      for (const loc of ['en', 'hi', 'ar'] as Locale[]) {
        next[loc] = next[loc].map((d) =>
          d.id === doc.id ? { ...d, is_published: nextState } : d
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
          payload: { entity: 'doctor', id: doc.id, is_published: nextState },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Status update failed');
      setSaveNotice(`"${doc.name}" is now ${nextState ? 'Active' : 'Hidden'}.`);
      router.refresh();
    } catch (err: any) {
      setByLocale(prev);
      setErrorNotice(err.message || 'Failed to toggle visibility.');
    }
  };

  const handleDelete = async (doc: Doctor) => {
    if (!canDelete) return;
    if (!confirm(`Permanently delete doctor "${doc.name}"?`)) return;

    const prev = byLocale;
    setByLocale((cur) => ({
      en: cur.en.filter((d) => d.id !== doc.id),
      hi: cur.hi.filter((d) => d.id !== doc.id),
      ar: cur.ar.filter((d) => d.id !== doc.id),
    }));

    try {
      const res = await fetch('/api/admin/content/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity: 'doctor', id: doc.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      setSaveNotice(`Doctor "${doc.name}" deleted.`);
      router.refresh();
    } catch (err: any) {
      setByLocale(prev);
      setErrorNotice(err.message || 'Could not delete doctor.');
    }
  };

  const nextDefaultOrder = doctors.reduce((max, d) => Math.max(max, d.sort_order ?? 0), 0) + 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-4 rounded-3xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3">
          <User className="w-5 h-5 text-khair-botanical" />
          <span className="font-serif text-lg font-bold text-khair-deepForest">
            Medical Consultants ({doctors.length})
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
                specialization: '',
                qualifications: '',
                experience_years: 5,
                biography: '',
                photo_url: '',
                sort_order: nextDefaultOrder,
                is_published: true,
              },
              true
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-xl shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Doctor</span>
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {doctors.map((doc) => (
          <div
            key={doc.id}
            className={`bg-white rounded-3xl p-6 border shadow-sm transition-all flex flex-col justify-between ${
              doc.is_published ? 'border-gray-200' : 'border-amber-200 bg-amber-50/20'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-mono text-[10px] font-bold text-khair-deepForest bg-khair-warmIvory px-2 py-0.5 rounded border border-khair-gold/30">
                    #{doc.sort_order}
                  </span>
                  <span className="font-mono text-[10px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded truncate">
                    {doc.slug}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => togglePublish(doc)}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 cursor-pointer flex-shrink-0 ${
                    doc.is_published ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {doc.is_published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  <span>{doc.is_published ? 'Active' : 'Hidden'}</span>
                </button>
              </div>

              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-khair-warmIvory border border-khair-gold/40 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {doc.photo_url && !doc.photo_url.endsWith('/khair-emblem.png') ? (
                    <img src={doc.photo_url} alt={doc.name} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-7 h-7 text-khair-botanical" />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="font-serif text-lg font-bold text-khair-deepForest truncate">
                    {doc.name}
                  </h3>
                  <p className="text-xs font-bold text-khair-goldDark truncate">
                    {doc.specialization}
                  </p>
                  <p className="text-[11px] text-gray-500 truncate">{doc.qualifications}</p>
                </div>
              </div>

              <p className="text-xs text-gray-600 line-clamp-3 mb-4 leading-relaxed">
                {doc.biography}
              </p>
            </div>

            <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => startEdit(doc, false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-lg border border-khair-gold/30 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit &amp; Localize</span>
              </button>

              {canDelete && (
                <button
                  type="button"
                  onClick={() => handleDelete(doc)}
                  aria-label={`Delete ${doc.name}`}
                  className="p-1.5 text-gray-400 hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {editingDoc && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={requestCloseModal}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl border border-khair-gold/30"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-bold tracking-widest uppercase text-khair-botanical">
                  DOCTOR CMS
                </span>
                <h3 className="font-serif text-xl font-bold text-khair-deepForest">
                  {isCreating
                    ? 'Add Medical Specialist'
                    : `Edit Profile: ${editingDoc.name || form.name}`}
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
              <div className="bg-khair-warmIvory/30 p-4 rounded-2xl border border-khair-softBeige/80">
                <ImageDropzone
                  value={form.photo_url}
                  onChange={(url) => setForm({ ...form, photo_url: url })}
                  folder="khair/doctors"
                  label="Doctor Portrait Photo"
                  aspectRatio="square"
                  hint="Drag & drop doctor portrait or headshot"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Doctor Name ({activeLang.toUpperCase()}) *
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
                    placeholder="dr-full-name"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Specialization ({activeLang.toUpperCase()}) *
                  </label>
                  <input
                    type="text"
                    required
                    dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                    value={form.specialization}
                    onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Qualifications ({activeLang.toUpperCase()}) *
                  </label>
                  <input
                    type="text"
                    required
                    dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                    value={form.qualifications}
                    onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Experience (Years) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    step={1}
                    required
                    value={form.experience_years}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        experience_years: Math.min(80, Math.max(0, Number(e.target.value) || 0)),
                      })
                    }
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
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
                    value={form.sort_order}
                    onChange={(e) =>
                      setForm({ ...form, sort_order: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Department
                  </label>
                  <select
                    value={form.department_id}
                    onChange={(e) => setForm({ ...form, department_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                  >
                    <option value="">General Clinic</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Biography &amp; Background ({activeLang.toUpperCase()}) *
                </label>
                <textarea
                  rows={4}
                  required
                  dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                  value={form.biography}
                  onChange={(e) => setForm({ ...form, biography: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="doc-pub"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                  className="rounded text-khair-deepForest focus:ring-khair-gold"
                />
                <label htmlFor="doc-pub" className="text-xs font-semibold text-gray-700">
                  Visible on public doctors listing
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
                      ? 'Create Doctor'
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
