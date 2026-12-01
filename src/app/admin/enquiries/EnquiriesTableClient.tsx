'use client';

import { useState, useEffect } from 'react';
import { ContactSubmission, SubmissionStatus } from '@/types';
import { Search, Trash2, CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function EnquiriesTableClient({
  initialSubmissions,
  canDelete = false,
}: {
  initialSubmissions: ContactSubmission[];
  canDelete?: boolean;
}) {
  const [submissions, setSubmissions] = useState<ContactSubmission[]>(initialSubmissions);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ContactSubmission | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    if (selected) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  const filtered = submissions.filter(
    (s) =>
      s.full_name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      (s.message && s.message.toLowerCase().includes(search.toLowerCase()))
  );

  const updateStatus = async (id: string, status: SubmissionStatus) => {
    if (busyId) return;
    setBusyId(id);
    const prev = submissions;
    const prevSelected = selected;

    setSubmissions((cur) => cur.map((s) => (s.id === id ? { ...s, status } : s)));
    if (selected && selected.id === id) {
      setSelected({ ...selected, status });
    }

    try {
      const res = await fetch(`/api/contact/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update enquiry status');
      showToast('success', `Enquiry marked as "${status}".`);
    } catch (err: any) {
      setSubmissions(prev);
      setSelected(prevSelected);
      showToast('error', err.message || 'Status update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const deleteSubmission = async (id: string) => {
    if (!canDelete || busyId) return;
    if (!confirm('Are you sure you want to permanently delete this enquiry?')) return;

    setBusyId(id);
    const prev = submissions;
    setSubmissions((cur) => cur.filter((s) => s.id !== id));
    if (selected && selected.id === id) setSelected(null);

    try {
      const res = await fetch(`/api/contact/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete enquiry');
      showToast('success', 'Enquiry permanently deleted.');
    } catch (err: any) {
      setSubmissions(prev);
      showToast('error', err.message || 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`fixed top-5 right-5 z-[100] flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl text-sm font-semibold border ${
            toast.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
          )}
          <span>{toast.msg}</span>
          <button type="button" onClick={() => setToast(null)} className="ml-2 text-gray-400 hover:text-gray-600">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="bg-white p-4 rounded-3xl border border-gray-200 shadow-sm flex items-center justify-between">
        <div className="relative w-full max-w-sm">
          <input
            type="text"
            placeholder="Search by name, email, or keywords..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3.5 py-2 pl-9 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
          />
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50/75 border-b border-gray-100 text-gray-500">
              <tr>
                <th className="py-3 px-4 font-semibold">Sender</th>
                <th className="py-3 px-4 font-semibold">Subject</th>
                <th className="py-3 px-4 font-semibold">Message Preview</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length > 0 ? (
                filtered.map((sub) => (
                  <tr key={sub.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-gray-800">
                      <div>{sub.full_name}</div>
                      <div className="text-[10px] text-gray-400 font-normal">{sub.email}</div>
                    </td>
                    <td className="py-3.5 px-4 text-gray-700 font-medium">
                      {sub.subject || 'General Enquiry'}
                    </td>
                    <td className="py-3.5 px-4 text-gray-500 max-w-xs truncate">{sub.message}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          sub.status === 'New'
                            ? 'bg-amber-100 text-amber-700'
                            : sub.status === 'Contacted'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {sub.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setSelected(sub)}
                        className="px-3 py-1.5 text-[11px] font-semibold text-khair-deepForest bg-khair-warmIvory rounded-lg border border-khair-gold/30 hover:bg-khair-softBeige cursor-pointer"
                      >
                        View
                      </button>
                      {canDelete && (
                        <button
                          type="button"
                          disabled={busyId === sub.id}
                          onClick={() => deleteSubmission(sub.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 cursor-pointer disabled:opacity-40"
                          title="Delete"
                          aria-label="Delete enquiry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-400">
                    No contact submissions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl border border-khair-gold/30"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-bold tracking-widest uppercase text-khair-botanical">
                  CONTACT MESSAGE
                </span>
                <h3 className="font-serif text-xl font-bold text-khair-deepForest">
                  {selected.full_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close modal"
                className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-gray-700">
              <div className="p-3 rounded-2xl bg-gray-50 grid grid-cols-2 gap-3">
                <div>
                  <span className="text-gray-400 block text-[10px]">Email</span>
                  <a href={`mailto:${selected.email}`} className="font-semibold text-khair-botanical underline">
                    {selected.email}
                  </a>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px]">Phone</span>
                  <span>{selected.phone || 'Not provided'}</span>
                </div>
              </div>

              <div>
                <span className="text-gray-400 block text-[10px] mb-1">Subject</span>
                <p className="font-bold text-gray-900">{selected.subject || 'General Enquiry'}</p>
              </div>

              <div className="p-4 rounded-2xl bg-khair-warmIvory/60 border border-khair-gold/30">
                <span className="text-gray-500 block text-[10px] mb-1 font-semibold">Message Content:</span>
                <p className="leading-relaxed whitespace-pre-line">{selected.message}</p>
              </div>

              <div className="space-y-2 pt-2">
                <span className="font-bold text-gray-900 block text-xs">Update Status:</span>
                <div className="flex gap-2">
                  {(['New', 'Contacted', 'Archived'] as SubmissionStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={busyId === selected.id}
                      onClick={() => updateStatus(selected.id, st)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer disabled:opacity-50 ${
                        selected.status === st
                          ? 'bg-khair-deepForest text-white border-khair-deepForest'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-5 py-2 text-xs font-bold text-white bg-khair-deepForest rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
