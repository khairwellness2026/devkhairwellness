'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SocialLink } from '@/types';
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
  ExternalLink,
} from 'lucide-react';

const PLATFORM_OPTIONS = [
  { value: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/khairinternational' },
  { value: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/khairinternational' },
  { value: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@khairinternational' },
  { value: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/company/khairinternational' },
  { value: 'x', label: 'X (Twitter)', placeholder: 'https://x.com/khairinternational' },
  { value: 'whatsapp', label: 'WhatsApp', placeholder: 'https://wa.me/919447360870' },
  { value: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@khairinternational' },
] as const;

type PlatformValue = (typeof PLATFORM_OPTIONS)[number]['value'];

function getPlatformLabel(platform: string): string {
  return PLATFORM_OPTIONS.find((p) => p.value === platform.toLowerCase())?.label || platform;
}

function getPlatformPlaceholder(platform: string): string {
  return (
    PLATFORM_OPTIONS.find((p) => p.value === platform.toLowerCase())?.placeholder ||
    'https://...'
  );
}

export default function SocialLinksTab({ initialLinks }: { initialLinks: SocialLink[] }) {
  const router = useRouter();
  const [links, setLinks] = useState<SocialLink[]>(initialLinks);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  // Add form state
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState<{
    platform: PlatformValue;
    url: string;
    sort_order: number;
    is_active: boolean;
  }>({
    platform: 'instagram',
    url: '',
    sort_order: initialLinks.length + 1,
    is_active: true,
  });
  const [adding, setAdding] = useState(false);

  // Edit inline state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{
    platform: PlatformValue;
    url: string;
    sort_order: number;
    is_active: boolean;
  }>({
    platform: 'instagram',
    url: '',
    sort_order: 1,
    is_active: true,
  });
  const [savingEdit, setSavingEdit] = useState(false);

  const usedPlatforms = new Set(links.map((l) => l.platform.toLowerCase()));
  const availablePlatforms = PLATFORM_OPTIONS.filter((p) => !usedPlatforms.has(p.value));

  const openAddForm = () => {
    const firstAvailable = availablePlatforms[0]?.value || 'instagram';
    const nextOrder =
      links.length > 0 ? Math.max(...links.map((l) => l.sort_order ?? 0)) + 1 : 1;
    setAddForm({
      platform: firstAvailable,
      url: '',
      sort_order: nextOrder,
      is_active: true,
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
      const res = await fetch('/api/admin/social-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add social link');

      setLinks((prev) =>
        [...prev, data.link].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      );
      setShowAdd(false);
      setNotice({ type: 'success', msg: `${getPlatformLabel(data.link.platform)} link added.` });
      router.refresh();
    } catch (err: any) {
      setNotice({ type: 'error', msg: err.message || 'Could not add social link.' });
    } finally {
      setAdding(false);
    }
  };

  const startEdit = (link: SocialLink) => {
    setShowAdd(false);
    setEditingId(link.id);
    setEditForm({
      platform: (link.platform.toLowerCase() as PlatformValue) || 'instagram',
      url: link.url,
      sort_order: link.sort_order ?? 0,
      is_active: link.is_active !== false,
    });
    setNotice(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    setSavingEdit(true);
    setNotice(null);

    try {
      const res = await fetch('/api/admin/social-links', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingId,
          ...editForm,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update social link');

      setLinks((prev) =>
        prev
          .map((item) => (item.id === editingId ? data.link : item))
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      );
      setEditingId(null);
      setNotice({ type: 'success', msg: `${getPlatformLabel(data.link.platform)} link updated.` });
      router.refresh();
    } catch (err: any) {
      setNotice({ type: 'error', msg: err.message || 'Could not update social link.' });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleActive = async (link: SocialLink) => {
    setBusyId(link.id);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/social-links', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: link.id,
          is_active: !link.is_active,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update status');

      setLinks((prev) => prev.map((item) => (item.id === link.id ? data.link : item)));
      router.refresh();
    } catch (err: any) {
      setNotice({ type: 'error', msg: err.message || 'Failed to toggle active status.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= links.length) return;

    const reordered = [...links];
    [reordered[index], reordered[targetIdx]] = [reordered[targetIdx], reordered[index]];
    const orders = reordered.map((item, idx) => ({
      id: item.id,
      sort_order: idx + 1,
    }));

    setBusyId(links[index].id);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/social-links', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orders }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reorder social links');

      if (Array.isArray(data.links)) {
        setLinks(data.links);
      } else {
        setLinks(
          reordered.map((item, idx) => ({
            ...item,
            sort_order: idx + 1,
          }))
        );
      }
      router.refresh();
    } catch (err: any) {
      setNotice({ type: 'error', msg: err.message || 'Reorder failed.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (link: SocialLink) => {
    if (!window.confirm(`Delete "${getPlatformLabel(link.platform)}" social link?`)) return;
    setBusyId(link.id);
    setNotice(null);

    try {
      const res = await fetch(`/api/admin/social-links?id=${encodeURIComponent(link.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete social link');

      setLinks((prev) => prev.filter((item) => item.id !== link.id));
      if (editingId === link.id) setEditingId(null);
      setNotice({ type: 'success', msg: `${getPlatformLabel(link.platform)} link removed.` });
      router.refresh();
    } catch (err: any) {
      setNotice({ type: 'error', msg: err.message || 'Failed to delete social link.' });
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
              Footer Social Media Links
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Only active links render in the public site footer, ordered by display position.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddForm}
            disabled={availablePlatforms.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen disabled:opacity-40 rounded-xl shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>
              {availablePlatforms.length === 0 ? 'All Platforms Added' : 'Add Social Link'}
            </span>
          </button>
        </div>

        {/* Add Form */}
        {showAdd && (
          <form
            onSubmit={handleAdd}
            className="p-5 rounded-2xl bg-khair-warmIvory/40 border border-khair-gold/40 space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-khair-deepForest uppercase tracking-wider">
                New Social Profile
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
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Platform *
                </label>
                <select
                  value={addForm.platform}
                  onChange={(e) =>
                    setAddForm({ ...addForm, platform: e.target.value as PlatformValue })
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                >
                  {availablePlatforms.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-6">
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Profile URL (must start with https://) *
                </label>
                <input
                  type="url"
                  required
                  pattern="https://.*"
                  dir="ltr"
                  value={addForm.url}
                  onChange={(e) => setAddForm({ ...addForm, url: e.target.value })}
                  placeholder={getPlatformPlaceholder(addForm.platform)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none font-mono"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                  Order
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

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addForm.is_active}
                  onChange={(e) => setAddForm({ ...addForm, is_active: e.target.checked })}
                  className="rounded border-gray-300 text-khair-deepForest focus:ring-khair-gold"
                />
                <span>Active (visible in website footer)</span>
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
                  <span>{adding ? 'Adding...' : 'Save Link'}</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Existing Social Links List */}
        {links.length === 0 ? (
          <div className="py-10 text-center rounded-2xl bg-gray-50 border border-dashed border-gray-200 space-y-2">
            <p className="text-xs font-semibold text-gray-600">No social media links configured.</p>
            <p className="text-[11px] text-gray-400">
              Click &ldquo;Add Social Link&rdquo; above to add Instagram, Facebook, YouTube, LinkedIn, X, WhatsApp, or TikTok.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {links.map((link, idx) => {
              const isEditing = editingId === link.id;
              const isBusy = busyId === link.id;

              if (isEditing) {
                return (
                  <form
                    key={link.id}
                    onSubmit={handleSaveEdit}
                    className="py-4 space-y-3 bg-khair-warmIvory/20 px-4 -mx-4 rounded-2xl"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                          Platform
                        </label>
                        <select
                          value={editForm.platform}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              platform: e.target.value as PlatformValue,
                            })
                          }
                          className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                        >
                          {PLATFORM_OPTIONS.filter(
                            (opt) =>
                              opt.value === link.platform.toLowerCase() ||
                              !usedPlatforms.has(opt.value)
                          ).map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-6">
                        <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                          Profile URL (https://) *
                        </label>
                        <input
                          type="url"
                          required
                          pattern="https://.*"
                          dir="ltr"
                          value={editForm.url}
                          onChange={(e) => setEditForm({ ...editForm, url: e.target.value })}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none font-mono"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                          Order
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

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editForm.is_active}
                          onChange={(e) =>
                            setEditForm({ ...editForm, is_active: e.target.checked })
                          }
                          className="rounded border-gray-300 text-khair-deepForest focus:ring-khair-gold"
                        />
                        <span>Active in footer</span>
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
                  key={link.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                        #{link.sort_order}
                      </span>
                      <span className="text-sm font-bold text-khair-deepForest">
                        {getPlatformLabel(link.platform)}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          link.is_active
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {link.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-gray-500 hover:text-khair-botanical font-mono inline-flex items-center gap-1 truncate max-w-full"
                    >
                      <span className="truncate">{link.url}</span>
                      <ExternalLink className="w-3 h-3 flex-shrink-0" />
                    </a>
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
                      disabled={isBusy || idx === links.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      title="Move down"
                      className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleActive(link)}
                      title={link.is_active ? 'Deactivate' : 'Activate'}
                      className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg disabled:opacity-40 cursor-pointer"
                    >
                      {link.is_active ? (
                        <Eye className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-gray-400" />
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => startEdit(link)}
                      title="Edit"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-xl border border-khair-gold/30 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(link)}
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
