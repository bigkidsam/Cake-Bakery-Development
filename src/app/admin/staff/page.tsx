'use client';

import React, { useState, useEffect } from 'react';
import { Shield, Plus, Trash2, History, Mail } from 'lucide-react';
import { StatusBadge } from '@/components/ui/Primitives';
import { useToast } from '@/components/ui/Toast';

export default function AdminStaffPage() {
  const { showToast } = useToast();
  const [staff, setStaff] = useState<any[]>([]);
  const [invitations, setInvitations] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('ORDER_MANAGER');

  const loadData = async () => {
    const res = await fetch('/api/admin/staff');
    if (res.status === 403) {
      setError('Access Restricted: Only SUPER_ADMIN can manage staff accounts and RBAC permissions.');
      return;
    }
    const data = await res.json();
    if (data.staff) setStaff(data.staff);
    if (data.invitations) setInvitations(data.invitations);
    if (data.auditLogs) setAuditLogs(data.auditLogs);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/staff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast('Staff account created', 'success');
      setName('');
      setEmail('');
      setPassword('');
      loadData();
    } else {
      showToast(data.error || 'Failed to create account', 'error');
    }
  };

  const handleInvite = async () => {
    if (!name.trim() || !email.trim()) {
      showToast('Enter name and email first to send invitation', 'info');
      return;
    }
    const res = await fetch('/api/admin/staff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'INVITE', name, email, role }),
    });
    if (res.ok) {
      showToast('Staff invitation recorded', 'success');
      setName('');
      setEmail('');
      loadData();
    }
  };

  const handleToggleSuspend = async (s: any) => {
    const nextStatus = s.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    const res = await fetch('/api/admin/staff', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: s.id, status: nextStatus }),
    });
    if (res.ok) {
      showToast(`Account ${nextStatus.toLowerCase()}`, 'info');
      loadData();
    }
  };

  const handleRoleChange = async (id: string, newRole: string) => {
    const res = await fetch('/api/admin/staff', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, role: newRole }),
    });
    if (res.ok) {
      showToast('Role updated', 'success');
      loadData();
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/staff?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Staff account removed', 'info');
      loadData();
    } else {
      const d = await res.json();
      showToast(d.error || 'Delete failed', 'error');
    }
  };

  if (error) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-[#B65353]/30 text-center space-y-2">
        <Shield className="w-8 h-8 text-[#B65353] mx-auto" />
        <p className="text-sm font-bold text-[#30251F]">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-[#30251F]">Staff Accounts, Invitations &amp; RBAC</h1>
        <p className="text-xs text-[#82756D]">
          Create or invite team members, suspend accounts, assign roles, and inspect audit logs
        </p>
      </div>

      <form onSubmit={handleCreate} className="bg-white p-5 rounded-2xl border border-[#E8DFD5] grid grid-cols-1 sm:grid-cols-6 gap-3 text-xs items-end">
        <div>
          <label className="font-bold text-[#30251F] block mb-1">Full Name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Staff Name" className="w-full px-3 py-2 rounded-xl border border-[#E8DFD5]" />
        </div>
        <div>
          <label className="font-bold text-[#30251F] block mb-1">Email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="staff@anvikabakers.com" className="w-full px-3 py-2 rounded-xl border border-[#E8DFD5]" />
        </div>
        <div>
          <label className="font-bold text-[#30251F] block mb-1">Password</label>
          <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 chars" className="w-full px-3 py-2 rounded-xl border border-[#E8DFD5]" />
        </div>
        <div>
          <label className="font-bold text-[#30251F] block mb-1">Role</label>
          <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E8DFD5] bg-white">
            <option value="ADMIN">ADMIN</option>
            <option value="ORDER_MANAGER">ORDER_MANAGER</option>
            <option value="KITCHEN_STAFF">KITCHEN_STAFF</option>
            <option value="DELIVERY_MANAGER">DELIVERY_MANAGER</option>
          </select>
        </div>
        <button type="submit" className="bg-[#493329] text-[#FAF7F2] py-2.5 px-3 rounded-xl font-bold flex items-center justify-center gap-1">
          <Plus className="w-4 h-4" /> Create
        </button>
        <button type="button" onClick={handleInvite} className="border border-[#E8DFD5] bg-[#FAF7F2] text-[#30251F] py-2.5 px-3 rounded-xl font-bold flex items-center justify-center gap-1">
          <Mail className="w-4 h-4" /> Invite
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-[#E8DFD5] space-y-3">
          <h2 className="text-base font-bold font-serif text-[#30251F]">Team Accounts ({staff.length})</h2>
          <div className="space-y-2.5">
            {staff.map((s) => (
              <div key={s.id} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFD5] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-[#30251F]">{s.name}</p>
                    <StatusBadge status={s.status || 'ACTIVE'} />
                  </div>
                  <p className="text-[11px] text-[#82756D]">{s.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  {s.role !== 'SUPER_ADMIN' ? (
                    <>
                      <select
                        value={s.role}
                        onChange={(e) => handleRoleChange(s.id, e.target.value)}
                        className="px-2 py-1 rounded-lg border border-[#E8DFD5] bg-white text-[11px] font-semibold"
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="ORDER_MANAGER">ORDER_MANAGER</option>
                        <option value="KITCHEN_STAFF">KITCHEN_STAFF</option>
                        <option value="DELIVERY_MANAGER">DELIVERY_MANAGER</option>
                      </select>
                      <button onClick={() => handleToggleSuspend(s)} className="px-2.5 py-1 rounded-lg border border-[#E8DFD5] bg-white text-[11px] font-semibold">
                        {s.status === 'SUSPENDED' ? 'Reactivate' : 'Suspend'}
                      </button>
                      <button onClick={() => handleDelete(s.id)} className="p-1.5 text-[#B65353] hover:bg-white rounded-lg">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <StatusBadge status="SUPER_ADMIN" />
                  )}
                </div>
              </div>
            ))}
          </div>

          {invitations.length > 0 && (
            <div className="pt-3 border-t border-[#E8DFD5] space-y-2">
              <p className="text-[10px] font-bold uppercase text-[#82756D]">Invitations</p>
              {invitations.map((inv) => (
                <div key={inv.id} className="flex justify-between items-center text-[11px] p-2 rounded-lg bg-[#FAF7F2]">
                  <span>{inv.name} ({inv.email}) • {inv.role}</span>
                  <StatusBadge status={inv.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8DFD5] space-y-3">
          <h2 className="text-base font-bold font-serif text-[#30251F] flex items-center gap-2">
            <History className="w-4 h-4 text-[#C5A477]" /> Administrative Audit Log
          </h2>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {auditLogs.length === 0 ? (
              <p className="text-xs text-[#82756D]">No administrative actions logged yet.</p>
            ) : (
              auditLogs.map((log) => (
                <div key={log.id} className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFD5] text-[11px] flex justify-between gap-2">
                  <div>
                    <span className="font-bold text-[#30251F]">{log.action}</span>
                    {log.targetId && <span className="font-mono text-[#493329] ml-1">({log.targetId})</span>}
                    <p className="text-[#82756D]">by {log.actorName} [{log.actorRole}]</p>
                  </div>
                  <span className="text-[#82756D] shrink-0">
                    {new Date(log.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
