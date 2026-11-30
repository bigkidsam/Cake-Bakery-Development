'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, Cake, ArrowLeft } from 'lucide-react';

export default function TrackLookupPage() {
  const router = useRouter();
  const [orderNumber, setOrderNumber] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = orderNumber.trim().toUpperCase();
    if (clean) {
      router.push(`/track/${clean}`);
    }
  };

  return (
    <div className="min-h-screen bg-bakery-50/50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-bakery-200 shadow-xl space-y-6 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-bakery-600 hover:text-bakery-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Storefront</span>
        </Link>

        <div className="w-14 h-14 rounded-full bg-bakery-100 text-bakery-600 flex items-center justify-center mx-auto shadow-inner">
          <Cake className="w-7 h-7" />
        </div>

        <div>
          <h1 className="text-2xl font-bold font-serif text-bakery-950">
            Track Your Cake Order
          </h1>
          <p className="text-xs text-bakery-600 mt-1">
            Enter your order number received via SMS or checkout (e.g. ANV-1024)
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="e.g. ANV-1001"
              className="w-full px-4 py-3 rounded-2xl border border-bakery-200 text-sm font-semibold uppercase focus:outline-none focus:ring-2 focus:ring-bakery-500 text-center tracking-wider"
              autoFocus
            />
          </div>

          <button
            type="submit"
            className="w-full bg-bakery-600 hover:bg-bakery-700 active:scale-95 text-white py-3 rounded-2xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>Track Live Status</span>
          </button>
        </form>
      </div>
    </div>
  );
}
