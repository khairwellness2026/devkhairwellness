'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Appointment, AppointmentNote, Department, AppointmentStatus } from '@/types';
import { escapeSafeCsvCell } from '@/components/admin/csv';
import {
  Search,
  Download,
  X,
  CheckCircle2,
  AlertCircle,
  MessageSquarePlus,
  Trash2,
  Loader2,
} from 'lucide-react';

interface Props {
  initialAppointments: Appointment[];
  departments: Department[];
  canDelete?: boolean;
}

export default function AppointmentsTableClient({
  initialAppointments,
  departments,
  canDelete = false,
}: Props) {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedApp, setSelectedApp] = useState<Appointment | null>(null);
  const [notes, setNotes] = useState<AppointmentNote[]>([]);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const selectedAppId = selectedApp?.id ?? null;

  useEffect(() => {
    if (!selectedAppId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedApp(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedAppId]);

  useEffect(() => {
    if (!selectedAppId) {
      setNotes([]);
      setNewNote('');
      setLoadingNotes(false);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;
    setNotes([]);
    setNewNote('');
    setLoadingNotes(true);

    fetch(`/api/appointments/${selectedAppId}/notes`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : { notes: [] }))
      .then((d) => {
        if (!cancelled) {
          setNotes(Array.isArray(d.notes) ? d.notes : []);
        }
      })
      .catch((err) => {
        if (!cancelled && err?.name !== 'AbortError') {
          setNotes([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingNotes(false);
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [selectedAppId]);

  const searchLower = search.trim().toLowerCase();
  const filtered = appointments.filter((app) => {
    const matchesSearch =
      !searchLower ||
      app.patient_name.toLowerCase().includes(searchLower) ||
      app.phone.toLowerCase().includes(searchLower) ||
      app.reference_no.toLowerCase().includes(searchLower) ||
      (app.email && app.email.toLowerCase().includes(searchLower));
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchesDept = deptFilter === 'all' || app.department_id === deptFilter;
    const matchesDate = !dateFilter || app.preferred_date === dateFilter;
    return matchesSearch && matchesStatus && matchesDept && matchesDate;
  });

  const handleStatusChange = async (appId: string, newStatus: AppointmentStatus) => {
    if (isUpdating) return;
    setIsUpdating(true);
    const prevAppointments = appointments;
    const prevSelected = selectedApp;

    setAppointments((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: newStatus } : a))
    );
    setSelectedApp((cur) => (cur && cur.id === appId ? { ...cur, status: newStatus } : cur));

    try {
      const res = await fetch(`/api/appointments/${appId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Update failed');
      }
      showToast('success', `Status updated to "${newStatus}"`);
      router.refresh();
    } catch (err: any) {
      setAppointments(prevAppointments);
      setSelectedApp((cur) => (cur && cur.id === appId ? prevSelected : cur));
      showToast('error', err.message || 'Failed to update status.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async (app: Appointment) => {
    if (!canDelete || deletingId) return;
    if (!confirm(`Permanently delete appointment ${app.reference_no} (${app.patient_name})?`)) {
      return;
    }

    setDeletingId(app.id);
    const prevAppointments = appointments;
    setAppointments((cur) => cur.filter((a) => a.id !== app.id));
    setSelectedApp((cur) => (cur && cur.id === app.id ? null : cur));

    try {
      const res = await fetch(`/api/appointments/${app.id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to delete appointment');
      showToast('success', `Appointment ${app.reference_no} deleted.`);
      router.refresh();
    } catch (err: any) {
      setAppointments(prevAppointments);
      showToast('error', err.message || 'Delete failed.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp || !newNote.trim() || savingNote) return;
    const targetAppId = selectedApp.id;
    setSavingNote(true);
    try {
      const res = await fetch(`/api/appointments/${targetAppId}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: newNote.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save note');
      setNotes((prev) => [...prev, data.note]);
      setNewNote('');
      showToast('success', 'Internal note added.');
      router.refresh();
    } catch (err: any) {
      showToast('error', err.message || 'Failed to save note.');
    } finally {
      setSavingNote(false);
    }
  };

  const exportCSV = () => {
    if (filtered.length === 0) {
      showToast('error', 'No matching appointments to export.');
      return;
    }

    const headers = [
      'Reference No',
      'Submitted At',
      'Patient Name',
      'Phone',
      'Email',
      'Department',
      'Preferred Date',
      'Preferred Time',
      'Status',
      'Message',
    ];
    const rows = filtered.map((a) =>
      [
        escapeSafeCsvCell(a.reference_no),
        escapeSafeCsvCell(a.created_at ? new Date(a.created_at).toISOString() : ''),
        escapeSafeCsvCell(a.patient_name),
        escapeSafeCsvCell(a.phone),
        escapeSafeCsvCell(a.email || ''),
        escapeSafeCsvCell(a.department_name || 'General'),
        escapeSafeCsvCell(a.preferred_date),
        escapeSafeCsvCell(a.preferred_time || ''),
        escapeSafeCsvCell(a.status),
        escapeSafeCsvCell(a.message || ''),
      ].join(',')
    );

    const csvText = '\uFEFF' + [headers.map(escapeSafeCsvCell).join(','), ...rows].join('\r\n');
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `khair_appointments_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`fixed top-5 right-5 z-[100] flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl text-sm font-semibold border transition-all ${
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
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-gray-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-0 w-full sm:w-auto sm:min-w-[200px] sm:max-w-xs">
            <input
              type="text"
              placeholder="Search patient, email, phone, ref..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-3.5 py-2 pl-9 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
            />
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            aria-label="Filter by department"
            className="px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter by preferred date"
              title="Filter by preferred appointment date"
              className="px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
            />
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="px-2 py-1.5 text-[11px] text-gray-500 hover:text-gray-800 bg-gray-100 rounded-lg cursor-pointer"
                title="Clear date filter"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={exportCSV}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-xl border border-khair-gold/40 transition-colors cursor-pointer flex-shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50/75 border-b border-gray-100 text-gray-500">
              <tr>
                <th className="py-3 px-4 font-semibold">Ref Code</th>
                <th className="py-3 px-4 font-semibold">Submitted</th>
                <th className="py-3 px-4 font-semibold">Patient Name</th>
                <th className="py-3 px-4 font-semibold">Contact Phone</th>
                <th className="py-3 px-4 font-semibold">Department</th>
                <th className="py-3 px-4 font-semibold">Date &amp; Slot</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length > 0 ? (
                filtered.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-khair-deepForest">
                      {app.reference_no}
                    </td>
                    <td className="py-3.5 px-4 text-gray-500 whitespace-nowrap">
                      {app.created_at ? (
                        <>
                          <span className="block font-medium text-gray-700">
                            {new Date(app.created_at).toLocaleDateString()}
                          </span>
                          <span className="block text-[10px] text-gray-400">
                            {new Date(app.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-gray-800">
                      {app.patient_name}
                      {app.email && (
                        <span className="block text-[10px] text-gray-400 font-normal">
                          {app.email}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-gray-700 whitespace-nowrap">
                      <a
                        href={`tel:${app.phone}`}
                        className="hover:text-khair-botanical hover:underline"
                      >
                        {app.phone}
                      </a>
                    </td>
                    <td className="py-3.5 px-4 text-gray-600">
                      {app.department_name || 'General Consultation'}
                    </td>
                    <td className="py-3.5 px-4 text-gray-600 whitespace-nowrap">
                      <span className="block font-medium">{app.preferred_date}</span>
                      <span className="block text-[10px] text-gray-400">
                        {app.preferred_time || 'Not specified'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          app.status === 'New'
                            ? 'bg-amber-100 text-amber-700'
                            : app.status === 'Contacted'
                            ? 'bg-blue-100 text-blue-700'
                            : app.status === 'Confirmed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : app.status === 'Completed'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedApp(app)}
                        className="px-3 py-1.5 text-[11px] font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-lg border border-khair-gold/30 transition-colors cursor-pointer"
                      >
                        Manage
                      </button>
                      {canDelete && (
                        <button
                          type="button"
                          disabled={deletingId === app.id}
                          onClick={() => handleDelete(app)}
                          aria-label={`Delete appointment ${app.reference_no}`}
                          title="Delete appointment"
                          className="p-1.5 text-gray-400 hover:text-red-500 cursor-pointer disabled:opacity-40 align-middle"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-gray-400">
                    No matching appointment records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedApp && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedApp(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl border border-khair-gold/30"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-bold tracking-widest uppercase text-khair-botanical">
                  ENQUIRY REFERENCE
                </span>
                <h3 className="font-mono text-xl font-bold text-khair-deepForest">
                  {selectedApp.reference_no}
                </h3>
                {selectedApp.created_at && (
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Submitted {new Date(selectedApp.created_at).toLocaleString()}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                aria-label="Close modal"
                className="p-1 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-gray-700">
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-gray-50">
                <div>
                  <span className="text-gray-400 block text-[10px]">Patient Name</span>
                  <span className="font-bold text-gray-900">{selectedApp.patient_name}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px]">Contact Phone</span>
                  <a
                    href={`tel:${selectedApp.phone}`}
                    className="font-bold text-khair-botanical underline"
                  >
                    {selectedApp.phone}
                  </a>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px]">Email</span>
                  {selectedApp.email ? (
                    <a
                      href={`mailto:${selectedApp.email}`}
                      className="font-semibold text-khair-botanical underline break-all"
                    >
                      {selectedApp.email}
                    </a>
                  ) : (
                    <span className="text-gray-400">Not provided</span>
                  )}
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px]">Department</span>
                  <span className="font-semibold">
                    {selectedApp.department_name || 'General Consultation'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px]">Preferred Date</span>
                  <span className="font-semibold">{selectedApp.preferred_date}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px]">Preferred Time</span>
                  <span className="font-semibold">
                    {selectedApp.preferred_time || 'Not specified'}
                  </span>
                </div>
              </div>

              {selectedApp.message && (
                <div className="p-3 rounded-2xl bg-khair-warmIvory/60 border border-khair-gold/30">
                  <span className="font-bold text-khair-deepForest block mb-1">
                    Patient Symptoms / Notes:
                  </span>
                  <p className="leading-relaxed whitespace-pre-line">{selectedApp.message}</p>
                </div>
              )}

              <div className="space-y-2 pt-1">
                <span className="font-bold text-gray-900 block text-xs">Update Status:</span>
                <div className="flex flex-wrap gap-2">
                  {(
                    ['New', 'Contacted', 'Confirmed', 'Completed', 'Cancelled'] as AppointmentStatus[]
                  ).map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleStatusChange(selectedApp.id, st)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer disabled:opacity-50 ${
                        selectedApp.status === st
                          ? 'bg-khair-deepForest text-white border-khair-deepForest shadow-sm'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-gray-100">
                <span className="font-bold text-gray-900 block text-xs">Internal Staff Notes:</span>
                {loadingNotes ? (
                  <div className="flex items-center gap-2 py-3 text-[11px] text-gray-400">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Loading notes...</span>
                  </div>
                ) : notes.length > 0 ? (
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {notes.map((n) => (
                      <div key={n.id} className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                        <p className="text-gray-700 whitespace-pre-line">{n.note}</p>
                        <div className="text-[10px] text-gray-400 mt-1 flex items-center justify-between gap-2">
                          <span className="font-medium text-gray-500">
                            {n.created_by_email || 'Staff'}
                          </span>
                          <span>{new Date(n.created_at).toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-gray-400">No internal notes recorded yet.</p>
                )}

                <form onSubmit={handleAddNote} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add coordinator note..."
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                  />
                  <button
                    type="submit"
                    disabled={savingNote || !newNote.trim()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-khair-botanical hover:bg-khair-deepForest disabled:opacity-50 rounded-xl cursor-pointer"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </form>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-gray-100">
              {canDelete ? (
                <button
                  type="button"
                  disabled={deletingId === selectedApp.id}
                  onClick={() => handleDelete(selectedApp)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Appointment</span>
                </button>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="px-5 py-2 text-xs font-bold text-white bg-khair-deepForest rounded-xl cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
