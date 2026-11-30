import React from 'react';
import AppShell from '@/components/AppShell';
import { ShieldCheck, Heart, MapPin } from 'lucide-react';

export default function AboutPage() {
  return (
    <AppShell>
      <div className="max-w-4xl mx-auto px-4 py-14 space-y-8">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-rosegold">Our Story</span>
          <h1 className="text-3xl sm:text-4xl font-black font-serif text-charcoal">
            About Anvika Bakers — Gomti Nagar, Lucknow
          </h1>
          <p className="text-sm text-charcoal/80 max-w-2xl mx-auto leading-relaxed">
            Born in Gomti Nagar, Anvika Bakers was founded with one simple promise: every Lucknow celebration deserves a freshly baked, 100% pure vegetarian &amp; eggless cake made without compromise.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-bakery-200 space-y-2">
            <ShieldCheck className="w-7 h-7 text-emerald-600" />
            <h3 className="font-bold font-serif text-base">100% Eggless Facility</h3>
            <p className="text-xs text-charcoal/75">Zero eggs, zero gelatine, and strict vegetarian kitchen hygiene.</p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-bakery-200 space-y-2">
            <Heart className="w-7 h-7 text-chocolate" />
            <h3 className="font-bold font-serif text-base">Handcrafted Fresh</h3>
            <p className="text-xs text-charcoal/75">Baked to order for your selected 3-hour slot using Belgian chocolate and real dairy cream.</p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-bakery-200 space-y-2">
            <MapPin className="w-7 h-7 text-rosegold" />
            <h3 className="font-bold font-serif text-base">Rooted in Lucknow</h3>
            <p className="text-xs text-charcoal/75">Serving Gomti Nagar, Gomti Nagar Extension, Indira Nagar, and Chinhat.</p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
