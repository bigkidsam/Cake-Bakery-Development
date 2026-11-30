'use client';

import React, { useState, useEffect } from 'react';
import { Tag, Plus, Trash2 } from 'lucide-react';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState(10);
  const [minCartValue, setMinCartValue] = useState(499);

  const loadCoupons = async () => {
    const res = await fetch('/api/coupons');
    const data = await res.json();
    if (data.coupons) setCoupons(data.coupons);
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, discountType, discountValue, minCartValue }),
    });
    if (res.ok) {
      setCode('');
      loadCoupons();
    }
  };

  const handleToggle = async (c: any) => {
    await fetch('/api/coupons', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: c.id, isActive: !c.isActive }),
    });
    loadCoupons();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/coupons?id=${id}`, { method: 'DELETE' });
    loadCoupons();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-slate-900">Coupons &amp; Discounts</h1>
        <p className="text-xs text-slate-600">Create percentage or fixed festival discounts for Anvika Bakers</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white p-5 rounded-3xl border border-slate-200 grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs items-end">
        <div>
          <label className="font-bold text-slate-700 block mb-1">Coupon Code</label>
          <input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="DIWALI20" className="w-full px-3 py-2 rounded-xl border border-slate-200 uppercase font-bold" />
        </div>
        <div>
          <label className="font-bold text-slate-700 block mb-1">Type</label>
          <select value={discountType} onChange={(e) => setDiscountType(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
            <option value="PERCENTAGE">Percentage (%)</option>
            <option value="FIXED">Fixed (₹)</option>
          </select>
        </div>
        <div>
          <label className="font-bold text-slate-700 block mb-1">Value</label>
          <input type="number" required value={discountValue} onChange={(e) => setDiscountValue(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div>
          <label className="font-bold text-slate-700 block mb-1">Min Cart (₹)</label>
          <input type="number" value={minCartValue} onChange={(e) => setMinCartValue(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <button type="submit" className="bg-chocolate text-cream py-2.5 px-4 rounded-xl font-bold flex items-center justify-center gap-1">
          <Plus className="w-4 h-4" />
          <span>Create Coupon</span>
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div key={c.id} className="bg-white p-5 rounded-3xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono font-black text-base text-chocolate flex items-center gap-1.5">
                <Tag className="w-4 h-4" />
                {c.code}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${c.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'}`}>
                {c.isActive ? 'Active' : 'Paused'}
              </span>
            </div>
            <p className="text-xs text-slate-700 font-semibold">
              {c.discountType === 'PERCENTAGE' ? `${c.discountValue}% OFF` : `₹${c.discountValue} OFF`} • Min Cart: ₹{c.minCartValue}
            </p>
            <p className="text-[11px] text-slate-500">Used: {c.usedCount} / {c.usageLimit}</p>
            <div className="flex gap-2 pt-1">
              <button onClick={() => handleToggle(c)} className="flex-1 py-1.5 rounded-xl border border-slate-200 text-xs font-bold">
                {c.isActive ? 'Pause' : 'Activate'}
              </button>
              <button onClick={() => handleDelete(c.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-xl">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
