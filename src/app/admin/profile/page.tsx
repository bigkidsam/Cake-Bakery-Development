'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  User,
  Shield,
  Bell,
  Sliders,
  CheckCircle2,
  Lock,
  Monitor,
  Settings,
  Users,
  AlertCircle,
} from 'lucide-react';
import { StatusBadge } from '@/components/ui/Primitives';
import { useToast } from '@/components/ui/Toast';

type AdminTab = 'overview' | 'personal' | 'security' | 'notifications' | 'dashboard';

export default function AdminProfilePage() {
  const { showToast } = useToast();
  const [admin, setAdmin] = useState<any>(null);
  const [integrations, setIntegrations] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<AdminTab>('overview');

  const [personalForm, setPersonalForm] = useState({
    name: '',
    phone: '',
    jobTitle: '',
    preferredLanguage: 'English',
    timeZone: 'Asia/Kolkata',
    avatarUrl: '',
  });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/profile');
      if (res.ok) {
        const d = await res.json();
        setAdmin(d.admin);
        setIntegrations(d.integrations);
        setPersonalForm({
          name: d.admin.name || '',
          phone: d.admin.phone || '',
          jobTitle: d.admin.jobTitle || 'Bakery Manager',
          preferredLanguage: d.admin.preferredLanguage || 'English',
          timeZone: d.admin.timeZone || 'Asia/Kolkata',
          avatarUrl: d.admin.avatarUrl || '',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (res.ok) {
      await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatarUrl: data.url }),
      });
      showToast('Admin profile photo updated', 'success');
      loadProfile();
    }
  };

  const handleSavePersonal = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(personalForm),
    });
    if (res.ok) {
      showToast('Profile updated', 'success');
      loadProfile();
    } else {
      const d = await res.json();
      showToast(d.error || 'Update failed', 'error');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const d = await res.json();
    if (res.ok) {
      showToast('Password updated securely', 'success');
      setCurrentPassword('');
      setNewPassword('');
      loadProfile();
    } else {
      showToast(d.error || 'Password update failed', 'error');
    }
  };

  const handleChangeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newEmail, currentPassword: emailPassword }),
    });
    const d = await res.json();
    if (res.ok) {
      showToast('Admin email updated securely', 'success');
      setNewEmail('');
      setEmailPassword('');
      loadProfile();
    } else {
      showToast(d.error || 'Email update failed', 'error');
    }
  };

  const handleToggle2FA = async () => {
    const res = await fetch('/api/admin/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ twoFactorEnabled: !admin.twoFactorEnabled }),
    });
    if (res.ok) {
      showToast(`2FA ${!admin.twoFactorEnabled ? 'enabled' : 'disabled'}`, 'success');
      loadProfile();
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    await fetch('/api/admin/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ revokeSessionId: sessionId }),
    });
    showToast('Session revoked', 'info');
    loadProfile();
  };

  const handleUpdatePrefs = async (partial: Record<string, any>) => {
    const res = await fetch('/api/admin/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preferences: partial }),
    });
    if (res.ok) {
      showToast('Preferences saved', 'success');
      loadProfile();
    }
  };

  if (loading || !admin) {
    return <div className="p-8 text-xs text-[#82756D]">Loading admin profile...</div>;
  }

  const prefs = admin.preferences || {};
  const canManageBusiness = ['SUPER_ADMIN', 'ADMIN'].includes(admin.role);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#C5A477]">
            Admin Account &amp; Security
          </p>
          <h1 className="text-2xl font-bold font-serif text-[#30251F]">My Admin Profile</h1>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl border border-[#E8DFD5]">
          {[
            { id: 'overview', label: 'Overview', icon: User },
            { id: 'personal', label: 'Personal Info', icon: Sliders },
            { id: 'security', label: 'Security Center', icon: Shield },
            { id: 'notifications', label: 'Notifications', icon: Bell },
            { id: 'dashboard', label: 'Dashboard Prefs', icon: Monitor },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as AdminTab)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
                  tab === t.id ? 'bg-[#493329] text-[#FAF7F2]' : 'text-[#82756D] hover:text-[#30251F]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-[#E8DFD5] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-[#F0E9DF] border border-[#E8DFD5] flex items-center justify-center">
                {admin.avatarUrl ? (
                  <Image src={admin.avatarUrl} alt={admin.name} fill className="object-cover" unoptimized />
                ) : (
                  <span className="font-serif font-bold text-2xl text-[#493329]">{admin.name.charAt(0)}</span>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold font-serif text-[#30251F]">{admin.name}</h2>
                  <StatusBadge status={admin.role} />
                  <StatusBadge status={admin.status} />
                </div>
                <p className="text-xs text-[#82756D] mt-0.5">
                  {admin.jobTitle} • {admin.email}
                </p>
                <p className="text-[11px] text-[#82756D]">
                  Member since {new Date(admin.createdAt).toLocaleDateString('en-IN')} • Time Zone: {admin.timeZone}
                </p>
              </div>
            </div>
            <button onClick={() => setTab('personal')} className="px-4 py-2 rounded-xl bg-[#493329] text-[#FAF7F2] text-xs font-semibold">
              Edit Profile
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
            <div className="bg-white p-4 rounded-2xl border border-[#E8DFD5]">
              <p className="text-[#82756D]">Email Verification</p>
              <p className="font-bold text-[#477A5B] mt-1">{admin.emailVerified ? '✓ Verified' : 'Unverified'}</p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-[#E8DFD5]">
              <p className="text-[#82756D]">Two-Factor Auth (2FA)</p>
              <p className={`font-bold mt-1 ${admin.twoFactorEnabled ? 'text-[#477A5B]' : 'text-[#C58C42]'}`}>
                {admin.twoFactorEnabled ? 'Enabled' : 'Disabled'}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-[#E8DFD5]">
              <p className="text-[#82756D]">Active Sessions</p>
              <p className="font-bold text-[#30251F] mt-1">{admin.sessions?.length || 1} active</p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-[#E8DFD5]">
              <p className="text-[#82756D]">Last Login</p>
              <p className="font-bold text-[#30251F] mt-1">
                {admin.lastLoginAt ? new Date(admin.lastLoginAt).toLocaleString('en-IN') : 'Current session'}
              </p>
            </div>
          </div>

          {canManageBusiness && (
            <div className="bg-[#F0E9DF] p-5 rounded-2xl border border-[#E8DFD5] flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold font-serif text-[#30251F]">Authorized Business &amp; Team Controls</p>
                <p className="text-xs text-[#82756D]">Quick links to store settings, RBAC staff management, and integrations</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/admin/settings" className="px-4 py-2 rounded-xl bg-white border border-[#E8DFD5] text-xs font-semibold flex items-center gap-1.5">
                  <Settings className="w-3.5 h-3.5" /> Business Settings
                </Link>
                {admin.role === 'SUPER_ADMIN' && (
                  <Link href="/admin/staff" className="px-4 py-2 rounded-xl bg-[#493329] text-[#FAF7F2] text-xs font-semibold flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" /> Staff &amp; Permissions
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. PERSONAL INFO */}
      {tab === 'personal' && (
        <div className="bg-white p-6 rounded-3xl border border-[#E8DFD5] space-y-6 max-w-2xl text-xs">
          <h2 className="text-xl font-bold font-serif text-[#30251F]">Admin Personal Information</h2>

          <div className="flex items-center gap-4">
            <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-[#F0E9DF] border border-[#E8DFD5] flex items-center justify-center">
              {personalForm.avatarUrl ? (
                <Image src={personalForm.avatarUrl} alt="Admin" fill className="object-cover" unoptimized />
              ) : (
                <User className="w-6 h-6 text-[#82756D]" />
              )}
            </div>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarUpload} className="text-xs" />
          </div>

          <form onSubmit={handleSavePersonal} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold block mb-1">Full Name</label>
              <input required value={personalForm.name} onChange={(e) => setPersonalForm({ ...personalForm, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5]" />
            </div>
            <div>
              <label className="font-bold block mb-1">Job Title</label>
              <input value={personalForm.jobTitle} onChange={(e) => setPersonalForm({ ...personalForm, jobTitle: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5]" />
            </div>
            <div>
              <label className="font-bold block mb-1">Mobile Number</label>
              <input value={personalForm.phone} onChange={(e) => setPersonalForm({ ...personalForm, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5]" />
            </div>
            <div>
              <label className="font-bold block mb-1">Assigned Role (Read-Only)</label>
              <input disabled value={admin.role} className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] bg-[#FAF7F2] text-[#82756D]" />
            </div>
            <div>
              <label className="font-bold block mb-1">Preferred Language</label>
              <select value={personalForm.preferredLanguage} onChange={(e) => setPersonalForm({ ...personalForm, preferredLanguage: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] bg-white">
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
              </select>
            </div>
            <div>
              <label className="font-bold block mb-1">Time Zone</label>
              <select value={personalForm.timeZone} onChange={(e) => setPersonalForm({ ...personalForm, timeZone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] bg-white">
                <option value="Asia/Kolkata">Asia/Kolkata (IST +05:30)</option>
                <option value="UTC">UTC</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button type="submit" className="bg-[#493329] text-[#FAF7F2] px-6 py-2.5 rounded-xl font-bold">
                Save Personal Info
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. SECURITY CENTER */}
      {tab === 'security' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="bg-white p-6 rounded-3xl border border-[#E8DFD5] space-y-5">
            <h2 className="text-lg font-bold font-serif text-[#30251F]">Password &amp; Two-Factor Auth</h2>
            <form onSubmit={handleChangePassword} className="space-y-3">
              <input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Current Password" className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5]" />
              <input type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New Password (min 8 chars)" className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5]" />
              <button type="submit" className="bg-[#493329] text-[#FAF7F2] px-5 py-2.5 rounded-xl font-bold">
                Change Admin Password
              </button>
            </form>

            <form onSubmit={handleChangeEmail} className="pt-4 border-t border-[#E8DFD5] space-y-3">
              <p className="font-bold text-[#30251F]">Change Login Email</p>
              <input type="email" required value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder={`New Email (current: ${admin.email})`} className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5]" />
              <input type="password" required value={emailPassword} onChange={(e) => setEmailPassword(e.target.value)} placeholder="Confirm Current Password" className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5]" />
              <button type="submit" className="bg-[#493329] text-[#FAF7F2] px-5 py-2.5 rounded-xl font-bold">
                Update Admin Email
              </button>
            </form>

            <div className="pt-4 border-t border-[#E8DFD5] flex items-center justify-between">
              <div>
                <p className="font-bold text-[#30251F]">Two-Factor Authentication (2FA)</p>
                <p className="text-[11px] text-[#82756D]">Require extra verification on unfamiliar logins</p>
              </div>
              <button onClick={handleToggle2FA} className={`px-4 py-2 rounded-xl font-bold ${admin.twoFactorEnabled ? 'bg-[#477A5B] text-white' : 'bg-[#F0E9DF] text-[#30251F]'}`}>
                {admin.twoFactorEnabled ? 'Enabled' : 'Enable 2FA'}
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#E8DFD5] space-y-4">
            <h2 className="text-lg font-bold font-serif text-[#30251F]">Active Sessions &amp; Security Events</h2>
            <div className="space-y-2 max-h-44 overflow-y-auto">
              {admin.sessions?.map((s: any) => (
                <div key={s.id} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFD5] flex justify-between items-center">
                  <div>
                    <p className="font-bold text-[#30251F]">{s.deviceInfo} • {s.location}</p>
                    <p className="text-[10px] text-[#82756D] truncate max-w-xs">{s.browser}</p>
                  </div>
                  <button onClick={() => handleRevokeSession(s.id)} className="text-[#B65353] font-bold hover:underline">
                    Revoke
                  </button>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-[#E8DFD5] space-y-2 max-h-44 overflow-y-auto">
              <p className="font-bold text-[#82756D] uppercase text-[10px]">Recent Security Activity</p>
              {admin.securityEvents?.map((ev: any) => (
                <div key={ev.id} className="flex justify-between text-[11px]">
                  <span className="font-semibold text-[#30251F]">{ev.eventType} — {ev.details}</span>
                  <span className="text-[#82756D]">{new Date(ev.createdAt).toLocaleTimeString('en-IN')}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. NOTIFICATION PREFERENCES */}
      {tab === 'notifications' && (
        <div className="bg-white p-6 rounded-3xl border border-[#E8DFD5] space-y-4 max-w-2xl text-xs">
          <h2 className="text-lg font-bold font-serif text-[#30251F]">Admin Notification Preferences</h2>
          <div className="space-y-2.5">
            {[
              { key: 'notifyNewOrder', label: 'New Order Alerts' },
              { key: 'notifyPaymentFail', label: 'Payment Failure Alerts (Critical)' },
              { key: 'notifyCancellation', label: 'Order Cancellation Alerts' },
              { key: 'notifyDelayedDelivery', label: 'Delayed Delivery Alerts' },
              { key: 'notifyLowStock', label: 'Low Stock / Slot Capacity Alerts' },
              { key: 'channelInApp', label: 'Channel: In-App Notification Center' },
              { key: 'channelEmail', label: 'Channel: Email Alerts' },
              { key: 'channelWhatsapp', label: 'Channel: WhatsApp Dispatch Alerts' },
            ].map((item) => (
              <label key={item.key} className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFD5] cursor-pointer">
                <span className="font-semibold text-[#30251F]">{item.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(prefs[item.key])}
                  onChange={(e) => handleUpdatePrefs({ [item.key]: e.target.checked })}
                  className="w-4 h-4 accent-[#493329]"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {/* 5. DASHBOARD PREFERENCES */}
      {tab === 'dashboard' && (
        <div className="bg-white p-6 rounded-3xl border border-[#E8DFD5] space-y-4 max-w-xl text-xs">
          <h2 className="text-lg font-bold font-serif text-[#30251F]">Personal Dashboard Preferences</h2>
          <div className="space-y-3">
            <div>
              <label className="font-bold block mb-1">Default Landing Page</label>
              <select
                value={prefs.defaultLandingPage || '/admin/dashboard'}
                onChange={(e) => handleUpdatePrefs({ defaultLandingPage: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] bg-white"
              >
                <option value="/admin/dashboard">Executive Dashboard</option>
                <option value="/admin/orders">Order Management</option>
                <option value="/admin/kitchen">Kitchen Preparation Panel</option>
                <option value="/admin/delivery">Delivery Command Center</option>
              </select>
            </div>
            <div>
              <label className="font-bold block mb-1">Preferred Order View</label>
              <select
                value={prefs.defaultOrderView || 'table'}
                onChange={(e) => handleUpdatePrefs({ defaultOrderView: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] bg-white"
              >
                <option value="table">Table View</option>
                <option value="kanban">Kanban Board View</option>
              </select>
            </div>
            <div>
              <label className="font-bold block mb-1">Interface Density</label>
              <select
                value={prefs.density || 'comfortable'}
                onChange={(e) => handleUpdatePrefs({ density: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] bg-white"
              >
                <option value="comfortable">Comfortable</option>
                <option value="compact">Compact</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
