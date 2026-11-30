import React from 'react';
import AppShell from '@/components/AppShell';

export default function TermsPage() {
  return (
    <AppShell>
      <div className="max-w-3xl mx-auto px-4 py-14 space-y-5">
        <h1 className="text-3xl font-black font-serif text-charcoal">Terms &amp; Conditions</h1>
        <div className="bg-white p-6 rounded-3xl border border-bakery-200 space-y-3 text-xs leading-relaxed text-charcoal/85">
          <p>All products sold on Anvika Bakers are 100% pure vegetarian and eggless. Pricing is inclusive of all current charges (non-GST registered).</p>
          <p>Deliveries are fulfilled within the selected 3-hour window across supported East Lucknow PIN codes.</p>
        </div>
      </div>
    </AppShell>
  );
}
