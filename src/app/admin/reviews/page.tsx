'use client';

import React, { useState, useEffect } from 'react';
import { Star } from 'lucide-react';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);

  const loadReviews = async () => {
    const res = await fetch('/api/reviews?all=true');
    const data = await res.json();
    if (data.reviews) setReviews(data.reviews);
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const toggleApproval = async (rev: any) => {
    await fetch('/api/reviews', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: rev.id, isApproved: !rev.isApproved }),
    });
    loadReviews();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-slate-900">Customer Reviews Moderation</h1>
        <p className="text-xs text-slate-600">Approve or hide customer reviews displayed on product pages</p>
      </div>

      <div className="space-y-3">
        {reviews.map((rev) => (
          <div key={rev.id} className="bg-white p-5 rounded-3xl border border-slate-200 flex flex-col sm:flex-row justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-900">{rev.product?.name}</span>
                {rev.isVerified && (
                  <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                    Verified Purchase
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 text-amber-500">
                {Array.from({ length: rev.rating }).map((_, idx) => (
                  <Star key={idx} className="w-3.5 h-3.5 fill-amber-500" />
                ))}
              </div>
              <p className="text-xs text-slate-700">&ldquo;{rev.comment}&rdquo;</p>
              <p className="text-[11px] text-slate-500">By {rev.authorName}</p>
            </div>
            <button
              onClick={() => toggleApproval(rev)}
              className={`self-start px-4 py-2 rounded-xl text-xs font-bold ${
                rev.isApproved ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {rev.isApproved ? 'Approved (Visible)' : 'Hidden (Click to Approve)'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
