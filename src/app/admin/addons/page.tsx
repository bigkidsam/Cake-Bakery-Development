'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Plus, X, Sparkles, Check, Trash2 } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { AddonItem } from '@/components/CakeCustomizerModal';

export default function AdminAddonsPage() {
  const [addons, setAddons] = useState<AddonItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [category, setCategory] = useState('sparkler');
  const [price, setPrice] = useState(99);
  const [imageUrl, setImageUrl] = useState('');

  const fetchAddons = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/addons');
      const data = await res.json();
      if (data.addons) setAddons(data.addons);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddons();
  }, []);

  const handleCreateAddon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/addons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, category, price: Number(price), imageUrl }),
      });
      if (res.ok) {
        setIsAddModalOpen(false);
        setName('');
        setImageUrl('');
        fetchAddons();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-slate-900">
            Party Essentials &amp; Add-ons
          </h1>
          <p className="text-xs text-slate-600">
            Manage celebratory sparklers, number candles, greeting banners &amp; flower combos
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 bg-bakery-600 hover:bg-bakery-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Essential</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {addons.map((addon) => (
          <div
            key={addon.id}
            className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4"
          >
            <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
              <Image
                src={addon.imageUrl}
                alt={addon.name}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10px] uppercase font-bold text-bakery-600 bg-bakery-50 px-2 py-0.5 rounded-md border border-bakery-100">
                {addon.category}
              </span>
              <h3 className="text-sm font-bold text-slate-900 truncate mt-1">
                {addon.name}
              </h3>
              <p className="text-sm font-extrabold text-slate-800 font-sans mt-0.5">
                {formatPrice(addon.price)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 font-serif">
                Add Party Essential
              </h3>
              <button onClick={() => setIsAddModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleCreateAddon} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Item Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Magic Sparkler Candle"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white font-medium"
                  >
                    <option value="sparkler">Sparkler</option>
                    <option value="candle">Candle</option>
                    <option value="flower">Flower Combo</option>
                    <option value="chocolate">Chocolate Box</option>
                    <option value="banner">Banner / Card</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  required
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-bakery-600 hover:bg-bakery-700 text-white px-5 py-2 rounded-xl text-xs font-bold"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
