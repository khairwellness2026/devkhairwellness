'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Edit3,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Save,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Info,
} from 'lucide-react';
import type { AdminNavItem } from './SettingsClient';

export default function NavigationTab({ initialItems }: { initialItems: AdminNavItem[] }) {
  const router = useRouter();
  const [items, setItems] = useState<AdminNavItem[]>(initialItems);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const [showAdd, setShowAdd] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addForm, setAddForm] = useState({
    path: '/',
    sort_order: initialItems.length + 1,
    is_published: true,
    en: '',
    hi: '',
    ar: '',
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    path: '/',
    sort_order: 1,
    is_published: true,
    en: '',
    hi: '',
    ar: '',
  });

  const openAdd = () => {
    const nextOrder =
      items.length > 0 ? Math.max(...items.map((i) => i.sort_order ?? 0)) + 1 : 1;
    setAddForm({
      path: '/',
      sort_order: nextOrder,
      is_published: true,
      en: '',
      hi: '',
      ar: '',
    });
    setEditingId(null);
    setShowAdd(true);
    setNotice(null);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    setNotice(null);

    try {
      const res = await fetch('/api/admin/navigation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: addForm.path,
          sort_order: addForm.sort_order,
          is_published: addForm.is_published,
          labels: {
            en: addForm.en,
            hi: addForm.hi,
            ar: addForm.ar,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add navigation item');

      setItems((prev) =>
        [...prev, data.item].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      );
      setShowAdd(false);
      setNotice({ type: 'success', msg: `Navigation link "${data.item.path}" created.` });
      router.refresh();
    } catch (err: any) {
      setNotice({ type: 'error', msg: err.message || 'Could not create navigation item.' });
    } finally {
      setAdding(false);
    }
  };

  const startEdit = (item: AdminNavItem) => {
    setShowAdd(false);
    setEditingId(item.id);
    setEditForm({
      path: item.path,
      sort_order: item.sort_order ?? 0,
      is_published: item.is_published,
      en: item.labels.en || '',
      hi: item.labels.hi || '',
      ar: item.labels.ar || '',
    });
    setNotice(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    setSavingEdit(true);
    setNotice(null);

    try {
      const res = await fetch('/api/admin/navigation', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingId,
          path: editForm.path,
          sort_order: editForm.sort_order,
          is_published: editForm.is_published,
          labels: {
            en: editForm.en,
            hi: editForm.hi,
            ar: editForm.ar,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update navigation item');

      setItems((prev) =>
        prev
          .map((item) => (item.id === editingId ? data.item : item))
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      );
      setEditingId(null);
      setNotice({ type: 'success', msg: `Navigation link "${data.item.path}" updated.` });
      router.refresh();
    } catch (err: any) {
      setNotice({ type: 'error', msg: err.message || 'Could not update navigation item.' });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleTogglePublished = async (item: AdminNavItem) => {
    setBusyId(item.id);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/navigation', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: item.id,
          is_published: !item.is_published,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to toggle visibility');

      setItems((prev) => prev.map((it) => (it.id === item.id ? data.item : it)));
      router.refresh();
    } catch (err: any) {
      setNotice({ type: 'error', msg: err.message || 'Failed to toggle status.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= items.length) return;

    const reordered = [...items];
    [reordered[index], reordered[targetIdx]] = [reordered[targetIdx], reordered[index]];
    const orders = reordered.map((it, idx) => ({
      id: it.id,
      sort_order: idx + 1,
    }));

    setBusyId(items[index].id);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/navigation', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orders }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reorder navigation items');

      if (Array.isArray(data.items)) {
        setItems(data.items);
      } else {
        setItems(reordered.map((it, idx) => ({ ...it, sort_order: idx + 1 })));
      }
      router.refresh();
    } catch (err: any) {
      setNotice({ type: 'error', msg: err.message || 'Reorder failed.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: AdminNavItem) => {
    if (
      !window.confirm(
        `Delete navigation item "${item.labels.en || item.path}" (${item.path})?`
      )
    ) {
      return;
    }

    setBusyId(item.id);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/navigation?id=${encodeURIComponent(item.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete navigation item');

      setItems((prev) => prev.filter((it) => it.id !== item.id));
      if (editingId === item.id) setEditingId(null);
      setNotice({ type: 'success', msg: `Navigation link "${item.path}" deleted.` });
      router.refresh();
    } catch (err: any) {
      setNotice({ type: 'error', msg: err.message || 'Delete failed.' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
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

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-khair-deepForest">
              Header &amp; Footer Navigation Menu
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Control top navigation and footer Quick Links with localized EN / HI / AR labels.
            </p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-xl shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Menu Item</span>
          </button>
        </div>

        <div className="p-3 rounded-2xl bg-khair-warmIvory/40 border border-khair-softBeige text-[11px] text-gray-600 flex items-start gap-2">
          <Info className="w-4 h-4 text-khair-botanical flex-shrink-0 mt-0.5" />
          <span>
            Paths must start with <code className="px-1 bg-white rounded border border-gray-200 font-mono">/</code> (locale prefix is added automatically). The <code className="px-1 bg-white rounded border border-gray-200 font-mono">/departments</code> item automatically retains its clinical departments dropdown in the header.
          </span>
        </div>

        {/* Add Form */}
        {showAdd && (
          <form
            onSubmit={handleAdd}
            className="p-5 rounded-2xl bg-khair-warmIvory/40 border border-khair-gold/40 space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-khair-deepForest uppercase tracking-wider">
                New Navigation Item
              </span>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-8">
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Internal Route Path *
                </label>
                <input
                  type="text"
                  required
                  dir="ltr"
                  value={addForm.path}
                  onChange={(e) => setAddForm({ ...addForm, path: e.target.value })}
                  placeholder="/about"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none font-mono"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={addForm.sort_order}
                  onChange={(e) =>
                    setAddForm({ ...addForm, sort_order: parseInt(e.target.value, 10) || 0 })
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  English Label (EN) *
                </label>
                <input
                  type="text"
                  required
                  value={addForm.en}
                  onChange={(e) => setAddForm({ ...addForm, en: e.target.value })}
                  placeholder="About Us"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Hindi Label (HI)
                </label>
                <input
                  type="text"
                  value={addForm.hi}
                  onChange={(e) => setAddForm({ ...addForm, hi: e.target.value })}
                  placeholder="हमारे बारे में"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Arabic Label (AR)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={addForm.ar}
                  onChange={(e) => setAddForm({ ...addForm, ar: e.target.value })}
                  placeholder="من نحن"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addForm.is_published}
                  onChange={(e) => setAddForm({ ...addForm, is_published: e.target.checked })}
                  className="rounded border-gray-300 text-khair-deepForest focus:ring-khair-gold"
                />
                <span>Published (visible in site navigation)</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-3.5 py-1.5 text-xs font-semibold text-gray-600 hover:bg-white rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adding}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen disabled:opacity-50 rounded-xl cursor-pointer"
                >
                  {adding ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  <span>{adding ? 'Saving...' : 'Add Item'}</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Navigation Items List */}
        {items.length === 0 ? (
          <div className="py-10 text-center rounded-2xl bg-gray-50 border border-dashed border-gray-200 space-y-2">
            <p className="text-xs font-semibold text-gray-600">No navigation items found in database.</p>
            <p className="text-[11px] text-gray-400">
              Public site uses default navigation links when no database rows exist. Add items here to customize menu order and labels.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {items.map((item, idx) => {
              const isEditing = editingId === item.id;
              const isBusy = busyId === item.id;

              if (isEditing) {
                return (
                  <form
                    key={item.id}
                    onSubmit={handleSaveEdit}
                    className="py-4 space-y-3 bg-khair-warmIvory/20 px-4 -mx-4 rounded-2xl"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-8">
                        <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                          Internal Route Path *
                        </label>
                        <input
                          type="text"
                          required
                          dir="ltr"
                          value={editForm.path}
                          onChange={(e) => setEditForm({ ...editForm, path: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none font-mono"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                          Display Order
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={999}
                          value={editForm.sort_order}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              sort_order: parseInt(e.target.value, 10) || 0,
                            })
                          }
                          className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                          English Label (EN) *
                        </label>
                        <input
                          type="text"
                          required
                          value={editForm.en}
                          onChange={(e) => setEditForm({ ...editForm, en: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                          Hindi Label (HI)
                        </label>
                        <input
                          type="text"
                          value={editForm.hi}
                          onChange={(e) => setEditForm({ ...editForm, hi: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                          Arabic Label (AR)
                        </label>
                        <input
                          type="text"
                          dir="rtl"
                          value={editForm.ar}
                          onChange={(e) => setEditForm({ ...editForm, ar: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editForm.is_published}
                          onChange={(e) =>
                            setEditForm({ ...editForm, is_published: e.target.checked })
                          }
                          className="rounded border-gray-300 text-khair-deepForest focus:ring-khair-gold"
                        />
                        <span>Published</span>
                      </label>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-white rounded-xl cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={savingEdit}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen disabled:opacity-50 rounded-xl cursor-pointer"
                        >
                          {savingEdit ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Save className="w-3.5 h-3.5" />
                          )}
                          <span>{savingEdit ? 'Saving...' : 'Save Changes'}</span>
                        </button>
                      </div>
                    </div>
                  </form>
                );
              }

              return (
                <div
                  key={item.id}
                  className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                        #{item.sort_order}
                      </span>
                      <span className="font-mono text-xs font-bold text-khair-deepForest bg-khair-warmIvory px-2 py-0.5 rounded border border-khair-gold/30">
                        {item.path}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          item.is_published
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {item.is_published ? 'Published' : 'Hidden'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-700">
                      <span>
                        <strong className="text-[10px] text-gray-400 uppercase mr-1">EN:</strong>
                        {item.labels.en || '—'}
                      </span>
                      <span>
                        <strong className="text-[10px] text-gray-400 uppercase mr-1">HI:</strong>
                        {item.labels.hi || <span className="text-gray-400 italic">falls back to EN</span>}
                      </span>
                      <span>
                        <strong className="text-[10px] text-gray-400 uppercase mr-1">AR:</strong>
                        {item.labels.ar ? (
                          <span dir="rtl">{item.labels.ar}</span>
                        ) : (
                          <span className="text-gray-400 italic">falls back to EN</span>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      disabled={isBusy || idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      title="Move up"
                      className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isBusy || idx === items.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      title="Move down"
                      className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleTogglePublished(item)}
                      title={item.is_published ? 'Hide from navigation' : 'Publish to navigation'}
                      className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg disabled:opacity-40 cursor-pointer"
                    >
                      {item.is_published ? (
                        <Eye className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-gray-400" />
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => startEdit(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-xl border border-khair-gold/30 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(item)}
                      title="Delete"
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-40 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
