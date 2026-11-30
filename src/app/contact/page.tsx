'use client';

import React, { useState } from 'react';
import AppShell from '@/components/AppShell';
import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react';

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto px-4 py-14 grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-6">
          <h1 className="text-3xl font-black font-serif text-charcoal">Contact Anvika Bakers</h1>
          <p className="text-xs text-charcoal/80 leading-relaxed">
            Have a custom wedding cake inquiry or need urgent delivery assistance in Lucknow? Reach our Gomti Nagar kitchen directly.
          </p>
          <div className="space-y-3 text-xs font-semibold text-charcoal">
            <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-chocolate" /> Gomti Nagar, Lucknow, UP - 226010</p>
            <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-chocolate" /> +91 98765 43210</p>
            <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-chocolate" /> hello@anvikabakers.in</p>
          </div>
          <a
            href="https://wa.me/919876543210"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-emerald-600 text-white px-5 py-3 rounded-2xl text-xs font-bold"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Message on WhatsApp</span>
          </a>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
          className="bg-white p-6 rounded-3xl border border-bakery-200 shadow-sm space-y-4"
        >
          <h2 className="text-lg font-bold font-serif">Send Us a Message</h2>
          <input required placeholder="Your Name" className="w-full px-4 py-2.5 rounded-xl border border-bakery-200 text-xs" />
          <input required type="tel" placeholder="Mobile Number" className="w-full px-4 py-2.5 rounded-xl border border-bakery-200 text-xs" />
          <textarea required rows={3} placeholder="Tell us about your event or cake inquiry..." className="w-full px-4 py-2.5 rounded-xl border border-bakery-200 text-xs" />
          <button type="submit" className="w-full bg-chocolate text-cream py-3 rounded-xl text-xs font-bold">
            Send Inquiry
          </button>
          {sent && <p className="text-xs text-emerald-700 font-semibold">Thank you! Our Gomti Nagar team will call you shortly.</p>}
        </form>
      </div>
    </AppShell>
  );
}
