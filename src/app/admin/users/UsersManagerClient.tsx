'use client';

import { useState } from 'react';
import { UserRole } from '@/types';
import { ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';

interface StaffUser {
  id: string;
  email: string;
  full_name?: string | null;
  role: UserRole;
  created_at?: string;
}

export default function UsersManagerClient({
  initialUsers,
  currentUserId,
}: {
  initialUsers: StaffUser[];
  currentUserId: string;
}) {
  const [users, setUsers] = useState<StaffUser[]>(initialUsers);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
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
      setNotice({ type: 'success', msg: `Role updated to ${newRole}.` });
    } catch (err: any) {
      setUsers(prev);
      setNotice({ type: 'error', msg: err.message || 'Could not update role.' });
    } finally {
      setBusyId(null);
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

      <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-gray-100">
          <h3 className="font-serif text-lg font-bold text-khair-deepForest">
            Authorized Administrative Staff ({users.length})
          </h3>
        </div>

        {users.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {users.map((u) => (
              <div key={u.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-khair-warmIvory border border-khair-gold/40 flex items-center justify-center font-bold text-khair-deepForest text-xs">
                    {(u.full_name || u.email || 'AD').slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800">
                      {u.full_name || 'Staff User'}
                      {u.id === currentUserId && (
                        <span className="ml-2 text-[10px] text-khair-botanical font-semibold">(You)</span>
                      )}
                    </h4>
                    <p className="text-[11px] text-gray-400">{u.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <select
                    value={u.role}
                    disabled={busyId === u.id}
                    onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-gray-200 bg-white focus:border-khair-gold outline-none disabled:opacity-50"
                  >
                    <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                    <option value="ADMIN">ADMIN</option>
                    <option value="EDITOR">EDITOR</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-gray-400 space-y-2">
            <ShieldCheck className="w-8 h-8 text-gray-300 mx-auto" />
            <p>No authorized staff profiles found yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
