import React from 'react';
import AppShell from '@/components/AppShell';

export default function DeliveryInfoPage() {
  return (
    <AppShell>
      <div className="max-w-3xl mx-auto px-4 py-14 space-y-6">
        <h1 className="text-3xl font-black font-serif text-charcoal">Lucknow Delivery Information</h1>
        <div className="bg-white p-6 rounded-3xl border border-bakery-200 space-y-4 text-xs leading-relaxed text-charcoal/85">
          <p><strong>Base Kitchen:</strong> Gomti Nagar, Lucknow, Uttar Pradesh.</p>
          <p><strong>Active Zones:</strong> Gomti Nagar (Free delivery), Gomti Nagar Extension, Indira Nagar, and Chinhat.</p>
          <p><strong>Time Windows:</strong> Morning (10 AM – 1 PM), Afternoon (2 PM – 5 PM), Evening (6 PM – 9 PM).</p>
          <p><strong>Delivery Fleet:</strong> Dispatched carefully via Porter, Borzo, Dunzo, or Shadowfax with temperature-safe packaging.</p>
        </div>
      </div>
    </AppShell>
  );
}
