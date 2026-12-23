'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserRole } from '@/types';
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  Trash2,
  Edit3,
  Check,
  X,
  Eye,
  EyeOff,
  Loader2,
  KeyRound,
  Copy,
  Share2,
} from 'lucide-react';

interface StaffUser {
  id: string;
  email: string;
  full_name?: string | null;
  role: UserRole;
  created_at?: string;
}

interface CreatedCredentials {
  full_name: string;
  email: string;
  password: string;
  role: UserRole;
  loginUrl: string;
}

function generateClientPassword(length = 14): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghjkmnpqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$%&*!';
  const all = upper + lower + digits + symbols;

  const randInt = (max: number) => {
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    return buf[0] % max;
  };
  const pick = (set: string) => set[randInt(set.length)];

  const chars = [
    pick(upper),
    pick(upper),
    pick(lower),
    pick(lower),
    pick(digits),
    pick(digits),
    pick(symbols),
    pick(symbols),
  ];
  while (chars.length < length) {
    chars.push(pick(all));
  }
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export default function UsersManagerClient({
  initialUsers,
  currentUserId,
}: {
  initialUsers: StaffUser[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [users, setUsers] = useState<StaffUser[]>(initialUsers);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [createdCreds, setCreatedCreds] = useState<CreatedCredentials | null>(null);
  const [copiedCreds, setCopiedCreds] = useState(false);

  // Inline full_name editing state
  const [editingNameId, setEditingNameId] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState('');

  // Add Staff User modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    email: '',
    full_name: '',
    role: 'EDITOR' as UserRole,
    password: '',
  });

  useEffect(() => {
    if (!showAddModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAddModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showAddModal]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setModalError(null);
    setNotice(null);

    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: newUserForm.email.trim(),
          full_name: newUserForm.full_name.trim(),
          role: newUserForm.role,
          password: newUserForm.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create staff user');

      const submittedEmail = newUserForm.email.trim();
      const submittedName = newUserForm.full_name.trim();
      const submittedRole = newUserForm.role;
      const submittedPassword = newUserForm.password;

      if (data.user) {
        setUsers((prev) => [data.user as StaffUser, ...prev]);
      }
      const origin =
        typeof window !== 'undefined' && window.location.origin
          ? window.location.origin
          : 'https://www.khairhealthcare.in';
      setCreatedCreds({
        full_name: submittedName,
        email: submittedEmail,
        password: submittedPassword,
        role: submittedRole,
        loginUrl: `${origin}/admin/login`,
      });
      setCopiedCreds(false);
      setNotice({
        type: 'success',
        msg: `Staff account created for ${submittedEmail} (${submittedRole}). Copy and share the login details below.`,
      });
      setShowAddModal(false);
      setNewUserForm({ email: '', full_name: '', role: 'EDITOR', password: '' });
      setShowPassword(false);
      router.refresh();
    } catch (err: any) {
      setModalError(err.message || 'Could not create staff account.');
    } finally {
      setCreating(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    if (
      userId === currentUserId &&
      newRole !== 'SUPER_ADMIN' &&
      !confirm(
        `Demote your own account to ${newRole}? You will lose access to Users & Roles and be redirected to the Dashboard.`
      )
    ) {
      return;
    }

    setBusyId(userId);
    setNotice(null);
    const prev = users;
    setUsers((cur) => cur.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));

    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, role: newRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Role update failed');

      if (userId === currentUserId && newRole !== 'SUPER_ADMIN') {
        router.push('/admin/dashboard');
        router.refresh();
        return;
      }

      setNotice({ type: 'success', msg: `Role updated to ${newRole}.` });
      router.refresh();
    } catch (err: any) {
      setUsers(prev);
      setNotice({ type: 'error', msg: err.message || 'Could not update role.' });
    } finally {
      setBusyId(null);
    }
  };

  const startEditName = (u: StaffUser) => {
    setEditingNameId(u.id);
    setNameDraft(u.full_name || '');
  };

  const handleSaveName = async (userId: string) => {
    const trimmed = nameDraft.trim();
    if (!trimmed) {
      setNotice({ type: 'error', msg: 'Full name cannot be empty.' });
      return;
    }

    setBusyId(userId);
    setNotice(null);
    const prev = users;
    setUsers((cur) => cur.map((u) => (u.id === userId ? { ...u, full_name: trimmed } : u)));

    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, full_name: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Name update failed');

      setEditingNameId(null);
      setNotice({ type: 'success', msg: 'Staff display name updated.' });
      router.refresh();
    } catch (err: any) {
      setUsers(prev);
      setNotice({ type: 'error', msg: err.message || 'Could not update display name.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteUser = async (u: StaffUser) => {
    if (u.id === currentUserId) return;
    if (
      !confirm(
        `Permanently remove staff user "${u.full_name || u.email}" (${u.email})? This deletes their admin access and login account.`
      )
    ) {
      return;
    }

    setBusyId(u.id);
    setNotice(null);
    const prev = users;
    setUsers((cur) => cur.filter((item) => item.id !== u.id));

    try {
      const res = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: u.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to remove staff user');

      setNotice({ type: 'success', msg: `Staff user "${u.email}" removed.` });
      router.refresh();
    } catch (err: any) {
      setUsers(prev);
      setNotice({ type: 'error', msg: err.message || 'Could not remove staff user.' });
    } finally {
      setBusyId(null);
    }
  };

  const formatCredentialsText = (creds: CreatedCredentials) =>
    [
      'KHAIR International — Admin Panel Login',
      `Name: ${creds.full_name}`,
      `Role: ${creds.role}`,
      `Login URL: ${creds.loginUrl}`,
      `Email: ${creds.email}`,
      `Password: ${creds.password}`,
      'Please keep these credentials confidential.',
    ].join('\n');

  const handleCopyCredentials = async () => {
    if (!createdCreds) return;
    try {
      await navigator.clipboard.writeText(formatCredentialsText(createdCreds));
      setCopiedCreds(true);
      setTimeout(() => setCopiedCreds(false), 3000);
    } catch {
      setNotice({
        type: 'error',
        msg: 'Could not copy automatically. Please select and copy the details manually.',
      });
    }
  };

  return (
    <div className="space-y-4">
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

      {createdCreds && (
        <div className="bg-[#FAF7EF] rounded-3xl p-5 sm:p-6 border border-khair-gold/50 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold tracking-widest uppercase text-khair-botanical">
                ONE-TIME SHAREABLE CREDENTIALS
              </span>
              <h4 className="font-serif text-lg font-bold text-khair-deepForest">
                Login Details for {createdCreds.full_name}
              </h4>
              <p className="text-[11px] text-gray-600 mt-0.5">
                Copy or share these login details now — passwords are encrypted and won&apos;t be
                shown again once dismissed.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreatedCreds(null)}
              aria-label="Dismiss credentials card"
              className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white rounded-2xl p-4 border border-khair-softBeige text-xs">
            <div>
              <span className="text-[10px] font-bold uppercase text-gray-400 block">Login URL</span>
              <span className="font-mono text-khair-deepForest break-all">
                {createdCreds.loginUrl}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-gray-400 block">Role</span>
              <span className="font-semibold text-khair-botanical">{createdCreds.role}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-gray-400 block">Email</span>
              <span className="font-mono text-gray-800 break-all">{createdCreds.email}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-gray-400 block">Password</span>
              <span className="font-mono font-bold text-khair-deepForest select-all">
                {createdCreds.password}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyCredentials}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-xl transition-colors cursor-pointer"
            >
              {copiedCreds ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCreds ? 'Copied Login Details!' : 'Copy Login Details'}</span>
            </button>

            <a
              href={`https://wa.me/?text=${encodeURIComponent(formatCredentialsText(createdCreds))}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-khair-deepForest bg-white hover:bg-emerald-50 border border-khair-softBeige hover:border-emerald-300 rounded-xl transition-colors"
            >
              <Share2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Share via WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setCreatedCreds(null)}
              className="px-3 py-2 text-xs font-semibold text-gray-500 hover:text-gray-700 cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
          <h3 className="font-serif text-lg font-bold text-khair-deepForest">
            Authorized Administrative Staff ({users.length})
          </h3>

          <button
            type="button"
            onClick={() => {
              setModalError(null);
              setShowAddModal(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-xl shadow-sm transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Staff User</span>
          </button>
        </div>

        {users.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {users.map((u) => {
              const isSelf = u.id === currentUserId;
              const isEditingName = editingNameId === u.id;

              return (
                <div
                  key={u.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-khair-warmIvory border border-khair-gold/40 flex items-center justify-center font-bold text-khair-deepForest text-xs flex-shrink-0">
                      {(u.full_name || u.email || 'AD').slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      {isEditingName ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={nameDraft}
                            onChange={(e) => setNameDraft(e.target.value)}
                            maxLength={150}
                            autoFocus
                            className="px-2.5 py-1 text-xs rounded-lg border border-khair-gold outline-none"
                          />
                          <button
                            type="button"
                            disabled={busyId === u.id}
                            onClick={() => handleSaveName(u.id)}
                            aria-label="Save name"
                            className="p-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer disabled:opacity-50"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingNameId(null)}
                            aria-label="Cancel name edit"
                            className="p-1 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-bold text-gray-800 truncate">
                            {u.full_name || 'Staff User'}
                            {isSelf && (
                              <span className="ml-2 text-[10px] text-khair-botanical font-semibold">
                                (You)
                              </span>
                            )}
                          </h4>
                          <button
                            type="button"
                            onClick={() => startEditName(u)}
                            aria-label={`Edit name for ${u.email}`}
                            title="Edit full name"
                            className="p-1 text-gray-400 hover:text-khair-deepForest cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                      <p className="text-[11px] text-gray-400 truncate">{u.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 flex-shrink-0">
                    <select
                      value={u.role}
                      disabled={busyId === u.id}
                      aria-label={`Role for ${u.email}`}
                      onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none disabled:opacity-50"
                    >
                      <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                      <option value="ADMIN">ADMIN</option>
                      <option value="EDITOR">EDITOR</option>
                    </select>

                    {!isSelf && (
                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => handleDeleteUser(u)}
                        aria-label={`Remove ${u.email}`}
                        title="Remove staff user"
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer disabled:opacity-40"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-gray-400 space-y-2">
            <ShieldCheck className="w-8 h-8 text-gray-300 mx-auto" />
            <p>No authorized staff profiles found yet.</p>
          </div>
        )}
      </div>

      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowAddModal(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-5 shadow-2xl border border-khair-gold/30"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-bold tracking-widest uppercase text-khair-botanical">
                  STAFF PROVISIONING
                </span>
                <h3 className="font-serif text-xl font-bold text-khair-deepForest">
                  Add Staff User
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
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

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={150}
                  value={newUserForm.full_name}
                  onChange={(e) => setNewUserForm({ ...newUserForm, full_name: e.target.value })}
                  placeholder="e.g. Dr. Fathima Rahman"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  maxLength={255}
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                  placeholder="coordinator@khairhealthcare.in"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Staff Role *
                </label>
                <select
                  value={newUserForm.role}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, role: e.target.value as UserRole })
                  }
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none"
                >
                  <option value="EDITOR">EDITOR (Manage content, appointments &amp; enquiries)</option>
                  <option value="ADMIN">ADMIN (Full CMS + deletes, settings &amp; logs)</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN (Full control including staff users)</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-gray-700">
                    Temporary Password (min 10 characters) *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const pwd = generateClientPassword(14);
                      setNewUserForm((prev) => ({ ...prev, password: pwd }));
                      setShowPassword(true);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-khair-botanical hover:text-khair-deepForest cursor-pointer"
                  >
                    <KeyRound className="w-3 h-3" />
                    <span>Generate Strong</span>
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={10}
                    maxLength={128}
                    value={newUserForm.password}
                    onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                    placeholder="At least 10 characters"
                    className="w-full px-3.5 py-2.5 pr-10 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen disabled:opacity-50 rounded-xl shadow-sm cursor-pointer"
                >
                  {creating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <UserPlus className="w-3.5 h-3.5" />
                  )}
                  <span>{creating ? 'Creating...' : 'Create Staff Account'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
