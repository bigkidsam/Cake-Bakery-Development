'use client';

import React, { useState, useEffect } from 'react';
import { Settings, CheckCircle2, AlertCircle, Save } from 'lucide-react';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<any>(null);
  const [integrations, setIntegrations] = useState<any>(null);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) setSettings(d.settings);
        if (d.integrations) setIntegrations(d.integrations);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setSavedMsg('Business settings saved successfully!');
      setTimeout(() => setSavedMsg(''), 3000);
    }
  };

  if (!settings) return <div className="p-8 text-xs">Loading settings...</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold font-serif text-slate-900">Business &amp; Integration Settings</h1>
        <p className="text-xs text-slate-600">Manage bakery profile, non-GST billing mode, and API configuration status</p>
      </div>

      {/* Integration Status Cards */}
      {integrations && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { name: 'Paytm Gateway', ok: integrations.paytmConfigured, env: 'PAYTM_MID, PAYTM_MERCHANT_KEY' },
            { name: 'WhatsApp Business API', ok: integrations.whatsappConfigured, env: 'WHATSAPP_API_TOKEN' },
            { name: 'Gemini AI Concierge', ok: integrations.geminiConfigured, env: 'GEMINI_API_KEY' },
          ].map((item) => (
            <div key={item.name} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">{item.name}</span>
                {item.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                )}
              </div>
              <p className={`text-[11px] font-semibold ${item.ok ? 'text-emerald-700' : 'text-amber-700'}`}>
                {item.ok ? 'Configured & Active' : 'Pending Configuration in .env'}
              </p>
              <p className="text-[10px] font-mono text-slate-400">{item.env}</p>
            </div>
          ))}
        </div>
      )}

      {savedMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold">
          {savedMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Bakery Name</label>
            <input value={settings.bakeryName} onChange={(e) => setSettings({ ...settings, bakeryName: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Contact Phone</label>
            <input value={settings.contactPhone} onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">WhatsApp Number (91...)</label>
            <input value={settings.whatsappNumber} onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Support Email</label>
            <input value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Kitchen Address</label>
          <input value={settings.kitchenAddress} onChange={(e) => setSettings({ ...settings, kitchenAddress: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200" />
        </div>

        <div className="p-4 bg-cream rounded-2xl border border-bakery-200 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-charcoal">GST Registration Status</p>
              <p className="text-[11px] text-gray-600">Currently disabled (Non-GST registered). Enable if GSTIN is obtained in the future.</p>
            </div>
            <input
              type="checkbox"
              checked={settings.isGstRegistered}
              onChange={(e) => setSettings({ ...settings, isGstRegistered: e.target.checked })}
              className="w-4 h-4 accent-chocolate"
            />
          </div>
          {settings.isGstRegistered && (
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="GSTIN Number" value={settings.gstNumber || ''} onChange={(e) => setSettings({ ...settings, gstNumber: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 bg-white" />
              <input type="number" placeholder="GST %" value={settings.gstRatePercent} onChange={(e) => setSettings({ ...settings, gstRatePercent: Number(e.target.value) })} className="px-3 py-2 rounded-xl border border-slate-200 bg-white" />
            </div>
          )}
        </div>

        <button type="submit" className="bg-chocolate text-cream px-6 py-2.5 rounded-xl font-bold inline-flex items-center gap-2">
          <Save className="w-4 h-4" />
          <span>Save Settings</span>
        </button>
      </form>
    </div>
  );
}
