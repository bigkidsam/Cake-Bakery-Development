'use client';

import React, { useState, useEffect } from 'react';
import { Users, Search, X, MapPin, ShoppingBag } from 'lucide-react';
import { StatusBadge, EmptyState } from '@/components/ui/Primitives';
import { useToast } from '@/components/ui/Toast';
import { formatPrice } from '@/lib/utils';

export default function AdminCustomersPage() {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [segmentFilter, setSegmentFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<any | null>(null);
  const [noteInput, setNoteInput] = useState('');

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/customers');
      const data = await res.json();
      if (data.customers) setCustomers(data.customers);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const res = await fetch('/api/admin/customers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: selected.id, internalNote: noteInput }),
    });
    if (res.ok) {
      showToast('Customer note saved', 'success');
      setSelected({ ...selected, internalNote: noteInput });
      loadCustomers();
    }
  };

  const filtered = customers.filter((c) => {
    const segOk = segmentFilter === 'ALL' || c.segment === segmentFilter;
    const q = search.trim().toLowerCase();
    const qOk =
      !q ||
      c.fullName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.includes(q);
    return segOk && qOk;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-[#30251F]">Customer CRM &amp; Segments</h1>
        <p className="text-xs text-[#82756D]">
          Real customer purchase history, saved addresses, and lifetime value across Lucknow
        </p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-[#E8DFD5] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'High-Value', 'Returning', 'New', 'Registered (No Orders)'].map((seg) => (
            <button
              key={seg}
              onClick={() => setSegmentFilter(seg)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                segmentFilter === seg ? 'bg-[#493329] text-[#FAF7F2]' : 'text-[#82756D] hover:bg-[#FAF7F2]'
              }`}
            >
              {seg}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#82756D] absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, email..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E8DFD5] text-xs"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E8DFD5] overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 text-xs text-[#82756D]">Loading customers...</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={Users} title="No customers found" description="No registered customers match the current filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] border-b border-[#E8DFD5] text-[#82756D] uppercase text-[10px]">
                <tr>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Joined</th>
                  <th className="py-3 px-4">Orders</th>
                  <th className="py-3 px-4">Total Spent</th>
                  <th className="py-3 px-4">Segment</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DFD5]">
                {filtered.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => {
                      setSelected(c);
                      setNoteInput(c.internalNote || '');
                    }}
                    className="hover:bg-[#FAF7F2]/60 cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <p className="font-bold text-[#30251F]">{c.fullName}</p>
                      <p className="text-[11px] text-[#82756D]">{c.email} • {c.phone}</p>
                    </td>
                    <td className="py-3 px-4 text-[#82756D]">
                      {new Date(c.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-3 px-4 font-bold">{c.totalOrders}</td>
                    <td className="py-3 px-4 font-bold text-[#493329]">{formatPrice(c.totalSpent)}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={c.segment} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button className="px-3 py-1 rounded-lg bg-[#F0E9DF] text-xs font-semibold">
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer Profile Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-[#FAF7F2] h-full overflow-y-auto p-6 space-y-5 border-l border-[#E8DFD5]">
            <div className="flex justify-between items-start border-b border-[#E8DFD5] pb-4">
              <div>
                <h2 className="text-xl font-bold font-serif text-[#30251F]">{selected.fullName}</h2>
                <p className="text-xs text-[#82756D]">{selected.email} • {selected.phone}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-full hover:bg-[#F0E9DF]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-white p-3.5 rounded-xl border border-[#E8DFD5]">
                <p className="text-[#82756D]">Total Orders</p>
                <p className="text-lg font-bold text-[#30251F]">{selected.totalOrders}</p>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-[#E8DFD5]">
                <p className="text-[#82756D]">Lifetime Spend</p>
                <p className="text-lg font-bold text-[#493329]">{formatPrice(selected.totalSpent)}</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-[#E8DFD5] space-y-2 text-xs">
              <p className="font-bold flex items-center gap-1.5 text-[#30251F]">
                <MapPin className="w-3.5 h-3.5 text-[#C5A477]" /> Saved Addresses ({selected.addresses?.length || 0})
              </p>
              {selected.addresses?.map((a: any) => (
                <p key={a.id} className="text-[11px] text-[#82756D] border-b border-[#E8DFD5]/60 pb-1 last:border-0">
                  {a.houseNumber}, {a.street}, {a.area} - {a.pincode}
                </p>
              ))}
            </div>

            <div className="bg-white p-4 rounded-2xl border border-[#E8DFD5] space-y-2 text-xs">
              <p className="font-bold flex items-center gap-1.5 text-[#30251F]">
                <ShoppingBag className="w-3.5 h-3.5 text-[#C5A477]" /> Recent Orders
              </p>
              {selected.orders?.slice(0, 5).map((o: any) => (
                <div key={o.id} className="flex justify-between text-[11px] py-1 border-b border-[#E8DFD5]/60 last:border-0">
                  <span className="font-mono font-bold">#{o.orderNumber}</span>
                  <span>{formatPrice(o.totalAmount)}</span>
                  <StatusBadge status={o.orderStatus} />
                </div>
              ))}
            </div>

            <form onSubmit={handleSaveNote} className="bg-white p-4 rounded-2xl border border-[#E8DFD5] space-y-3 text-xs">
              <label className="font-bold text-[#30251F] block">Internal CRM Note</label>
              <textarea
                rows={3}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Customer preferences, allergy notes, VIP instructions..."
                className="w-full px-3 py-2 rounded-xl border border-[#E8DFD5]"
              />
              <button type="submit" className="w-full bg-[#493329] text-[#FAF7F2] py-2 rounded-xl font-bold">
                Save Note
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
