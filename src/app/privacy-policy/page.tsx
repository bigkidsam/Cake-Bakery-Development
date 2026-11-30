import React from 'react';
import AppShell from '@/components/AppShell';

export default function PrivacyPolicyPage() {
  return (
    <AppShell>
      <div className="max-w-3xl mx-auto px-4 py-14 space-y-5">
        <h1 className="text-3xl font-black font-serif text-charcoal">Privacy Policy</h1>
        <div className="bg-white p-6 rounded-3xl border border-bakery-200 space-y-3 text-xs leading-relaxed text-charcoal/85">
          <p>Anvika Bakers respects your privacy. Customer details (name, phone number, Lucknow delivery address, and uploaded photo cake images) are used strictly to bake and deliver your order.</p>
          <p>Uploaded photos are stored securely and never shared with third parties.</p>
        </div>
      </div>
    </AppShell>
  );
}
