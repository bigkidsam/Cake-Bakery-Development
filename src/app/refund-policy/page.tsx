import React from 'react';
import AppShell from '@/components/AppShell';

export default function RefundPolicyPage() {
  return (
    <AppShell>
      <div className="max-w-3xl mx-auto px-4 py-14 space-y-5">
        <h1 className="text-3xl font-black font-serif text-charcoal">Cancellation &amp; Refund Policy</h1>
        <div className="bg-white p-6 rounded-3xl border border-bakery-200 space-y-3 text-xs leading-relaxed text-charcoal/85">
          <p>Because our cakes are baked fresh to order, cancellations are accepted up to <strong>4 hours</strong> before the start of your chosen delivery slot.</p>
          <p>Custom photo cakes or multi-tier wedding orders cannot be cancelled once baking/printing has commenced.</p>
        </div>
      </div>
    </AppShell>
  );
}
