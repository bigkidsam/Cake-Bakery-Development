import React from 'react';
import AppShell from '@/components/AppShell';

export default function FaqPage() {
  const faqs = [
    { q: 'Are all cakes 100% eggless and pure vegetarian?', a: 'Yes! Anvika Bakers operates a 100% pure vegetarian, eggless baking facility in Gomti Nagar, Lucknow.' },
    { q: 'Which areas in Lucknow do you deliver to?', a: 'We currently deliver across Gomti Nagar (226010), Gomti Nagar Extension (226028), Indira Nagar (226016), and Chinhat.' },
    { q: 'What are your daily delivery slots?', a: 'Morning (10 AM - 1 PM), Afternoon (2 PM - 5 PM), and Evening (6 PM - 9 PM).' },
    { q: 'How do edible photo cakes work?', a: 'Upload any clear JPG/PNG/WEBP photo during customization. We print it using food-grade edible colours on imported sugar sheet.' },
  ];

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto px-4 py-14 space-y-6">
        <h1 className="text-3xl font-black font-serif text-charcoal">Frequently Asked Questions</h1>
        <div className="space-y-4">
          {faqs.map((f) => (
            <div key={f.q} className="bg-white p-5 rounded-2xl border border-bakery-200 space-y-1.5">
              <h3 className="font-bold text-sm text-charcoal">{f.q}</h3>
              <p className="text-xs text-charcoal/80 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
