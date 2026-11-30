'use client';

import React, { useState, useEffect } from 'react';
import { Clock, ShieldAlert, CheckCircle2, Save } from 'lucide-react';

export default function AdminSlotsPage() {
  const [slots, setSlots] = useState<any[]>([]);
  const [blockedDates, setBlockedDates] = useState<any[]>([]);
  const [newBlockDate, setNewBlockDate] = useState('');
  const [newBlockReason, setNewBlockReason] = useState('Festival / Bakery Closed');
  const [loading, setLoading] = useState(true);
  const [capacities, setCapacities] = useState<{ [id: string]: number }>({});
  const [savedMsg, setSavedMsg] = useState('');

  const fetchSlots = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/slots');
      const data = await res.json();
      if (data.slots) {
        setSlots(data.slots);
        const map: { [id: string]: number } = {};
        data.slots.forEach((s: any) => {
          map[s.id] = s.maxCapacity;
        });
        setCapacities(map);
      }
      if (data.blockedDates) setBlockedDates(data.blockedDates);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlots();
  }, []);

  const handleCapacityChange = (id: string, val: number) => {
    setCapacities((prev) => ({ ...prev, [id]: val }));
  };

  const handleSaveSlot = async (slot: any) => {
    try {
      const newCap = capacities[slot.id] || slot.maxCapacity;
      const res = await fetch('/api/slots', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: slot.id, maxCapacity: newCap }),
      });
      if (res.ok) {
        setSavedMsg(`Slot ${slot.slotWindow} capacity updated to ${newCap}!`);
        setTimeout(() => setSavedMsg(''), 3000);
        fetchSlots();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleActive = async (slot: any) => {
    try {
      const res = await fetch('/api/slots', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: slot.id, isActive: !slot.isActive }),
      });
      if (res.ok) fetchSlots();
    } catch (err) {
      console.error(err);
    }
  };

  const handleBlockDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlockDate) return;
    await fetch('/api/slots', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ blockDate: newBlockDate, blockReason: newBlockReason }),
    });
    setNewBlockDate('');
    fetchSlots();
  };

  const handleUnblockDate = async (date: string) => {
    await fetch('/api/slots', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ unblockDate: date }),
    });
    fetchSlots();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-slate-900">
          Delivery Slots &amp; Capacity Throttling
        </h1>
        <p className="text-xs text-slate-600">
          Control maximum baking &amp; dispatch capacity per delivery window in Gomti Nagar
        </p>
      </div>

      {savedMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {slots.map((slot) => {
          const cap = capacities[slot.id] ?? slot.maxCapacity;
          const handleBlockDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlockDate) return;
    await fetch('/api/slots', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ blockDate: newBlockDate, blockReason: newBlockReason }),
    });
    setNewBlockDate('');
    fetchSlots();
  };

  const handleUnblockDate = async (date: string) => {
    await fetch('/api/slots', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ unblockDate: date }),
    });
    fetchSlots();
  };

  return (
            <div
              key={slot.id}
              className={`p-6 rounded-3xl border shadow-sm space-y-4 bg-white transition-all ${
                slot.isActive ? 'border-slate-200' : 'border-red-200 bg-red-50/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-2xl bg-bakery-100 text-bakery-600 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <button
                  onClick={() => handleToggleActive(slot)}
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase transition-colors ${
                    slot.isActive
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                      : 'bg-red-100 text-red-800 hover:bg-red-200'
                  }`}
                >
                  {slot.isActive ? 'Active Slot' : 'Kitchen Blocked'}
                </button>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900 font-serif">
                  {slot.slotWindow}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Standard Lucknow Delivery Window
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                <label className="text-[11px] font-bold text-slate-700 block">
                  Max Cake Orders per Window:
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={cap}
                    onChange={(e) => handleCapacityChange(slot.id, Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold"
                  />
                  <button
                    onClick={() => handleSaveSlot(slot)}
                    className="bg-bakery-600 hover:bg-bakery-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1"
                    title="Save capacity"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Blocked Dates Manager */}
      <div className="bg-white p-6 rounded-3xl border border-[#E8DFD5] space-y-4">
        <div>
          <h2 className="text-base font-bold font-serif text-[#30251F]">Block Unavailable Dates</h2>
          <p className="text-xs text-[#82756D]">Prevent customers from booking deliveries on holidays or maintenance days</p>
        </div>
        <form onSubmit={handleBlockDate} className="flex flex-col sm:flex-row gap-2 text-xs">
          <input type="date" required value={newBlockDate} onChange={(e) => setNewBlockDate(e.target.value)} className="px-3 py-2 rounded-xl border border-[#E8DFD5]" />
          <input value={newBlockReason} onChange={(e) => setNewBlockReason(e.target.value)} placeholder="Reason (e.g. Holi Holiday)" className="flex-1 px-3 py-2 rounded-xl border border-[#E8DFD5]" />
          <button type="submit" className="bg-[#493329] text-[#FAF7F2] px-5 py-2 rounded-xl font-bold">Block Date</button>
        </form>
        {blockedDates.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {blockedDates.map((b) => (
              <div key={b.id} className="flex items-center gap-2 bg-[#FAF7F2] border border-[#E8DFD5] px-3 py-1.5 rounded-xl text-xs">
                <span className="font-bold text-[#30251F]">{b.date}</span>
                <span className="text-[#82756D]">({b.reason})</span>
                <button onClick={() => handleUnblockDate(b.date)} className="text-[#B65353] font-bold ml-1">×</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
