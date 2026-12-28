'use client';

import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Trash2, Truck, Calendar, Edit2, ExternalLink } from 'lucide-react';
import { StatusBadge } from '@/components/ui/Primitives';
import { useToast } from '@/components/ui/Toast';
import { formatPrice } from '@/lib/utils';

export default function AdminDeliveryCommandPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<'dispatch' | 'zones'>('dispatch');
  const [orders, setOrders] = useState<any[]>([]);
  const [zones, setZones] = useState<any[]>([]);

  const [name, setName] = useState('');
  const [pincodes, setPincodes] = useState('');
  const [deliveryCharge, setDeliveryCharge] = useState(0);
  const [minOrderAmount, setMinOrderAmount] = useState(299);

  // Rider / Porter assignment state
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [fleetForm, setFleetForm] = useState({
    assignedFleet: 'Porter',
    riderName: '',
    riderPhone: '',
    trackingUrl: '',
  });
  const [savingFleet, setSavingFleet] = useState(false);

  const openAssignForm = (o: any) => {
    setEditingOrderId(o.id);
    setFleetForm({
      assignedFleet: o.assignedFleet || 'Porter',
      riderName: o.riderName || '',
      riderPhone: o.riderPhone || '',
      trackingUrl: o.trackingUrl || '',
    });
  };

  const handleSaveFleet = async (orderId: string) => {
    setSavingFleet(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fleetForm),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to assign rider', 'error');
        return;
      }
      showToast('Delivery rider & tracking link saved!', 'success');
      setEditingOrderId(null);
      loadAll();
    } catch {
      showToast('Network error saving rider', 'error');
    } finally {
      setSavingFleet(false);
    }
  };

  const loadAll = async () => {
    const [oRes, zRes] = await Promise.all([
      fetch('/api/orders'),
      fetch('/api/delivery/zones?all=true'),
    ]);
    const oData = await oRes.json();
    const zData = await zRes.json();
    if (oData.orders) setOrders(oData.orders);
    if (zData.zones) setZones(zData.zones);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAddZone = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/delivery/zones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, pincodes, deliveryCharge, minOrderAmount }),
    });
    if (res.ok) {
      setName('');
      setPincodes('');
      showToast('Delivery zone added', 'success');
      loadAll();
    }
  };

  const handleToggleZone = async (z: any) => {
    await fetch('/api/delivery/zones', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: z.id, isActive: !z.isActive }),
    });
    loadAll();
  };

  const handleDeleteZone = async (id: string) => {
    await fetch(`/api/delivery/zones?id=${id}`, { method: 'DELETE' });
    showToast('Zone deleted', 'info');
    loadAll();
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const todaysDeliveries = orders.filter((o) => o.slotDate === todayStr && o.orderStatus !== 'CANCELLED');
  const upcomingDeliveries = orders.filter((o) => o.slotDate > todayStr && o.orderStatus !== 'CANCELLED');
  const completedDeliveries = orders.filter((o) => o.orderStatus === 'DELIVERED');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-[#30251F]">Delivery Command Center</h1>
          <p className="text-xs text-[#82756D]">
            Monitor today&apos;s Lucknow dispatches, Porter/Borzo fleet bookings, and serviceable PIN codes
          </p>
        </div>

        <div className="flex gap-2 bg-white p-1 rounded-xl border border-[#E8DFD5]">
          <button
            onClick={() => setTab('dispatch')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold ${
              tab === 'dispatch' ? 'bg-[#493329] text-[#FAF7F2]' : 'text-[#82756D]'
            }`}
          >
            Dispatch Schedule
          </button>
          <button
            onClick={() => setTab('zones')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold ${
              tab === 'zones' ? 'bg-[#493329] text-[#FAF7F2]' : 'text-[#82756D]'
            }`}
          >
            Zones &amp; Fees ({zones.length})
          </button>
        </div>
      </div>

      {tab === 'dispatch' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-[#E8DFD5]">
              <p className="text-xs text-[#82756D]">Today&apos;s Scheduled Drops</p>
              <p className="text-2xl font-bold text-[#30251F] mt-1">{todaysDeliveries.length}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-[#E8DFD5]">
              <p className="text-xs text-[#82756D]">Upcoming Future Bookings</p>
              <p className="text-2xl font-bold text-[#493329] mt-1">{upcomingDeliveries.length}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-[#E8DFD5]">
              <p className="text-xs text-[#82756D]">Completed Deliveries</p>
              <p className="text-2xl font-bold text-[#477A5B] mt-1">{completedDeliveries.length}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E8DFD5] overflow-hidden">
            <div className="p-4 border-b border-[#E8DFD5] font-bold text-sm flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#C5A477]" />
              <span>Active Dispatch Schedule</span>
            </div>
            <div className="divide-y divide-[#E8DFD5]">
              {orders.filter((o) => o.orderStatus !== 'CANCELLED').slice(0, 15).map((o) => (
                <div key={o.id} className="p-4 space-y-3 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-[#30251F]">#{o.orderNumber}</span>
                        <StatusBadge status={o.orderStatus} />
                        <span className="text-[#82756D] flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {o.slotDate} ({o.slotWindow})
                        </span>
                      </div>
                      <p className="font-semibold text-[#30251F]">{o.customerName} ({o.customerPhone})</p>
                      <p className="text-[#82756D]">{o.address}, {o.locality} - {o.pincode}</p>
                    </div>

                    <div className="flex items-center gap-3 self-start sm:self-center">
                      <div className="text-left sm:text-right space-y-0.5">
                        <p className="font-bold text-[#493329]">{o.assignedFleet || 'Unassigned Fleet'}</p>
                        {o.riderName && <p className="text-[11px] text-[#82756D]">{o.riderName} ({o.riderPhone})</p>}
                        {o.trackingUrl && (
                          <a
                            href={o.trackingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline"
                          >
                            <span>Live Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      {o.orderStatus !== 'DELIVERED' && (
                        <button
                          type="button"
                          onClick={() => (editingOrderId === o.id ? setEditingOrderId(null) : openAssignForm(o))}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#E8DFD5] bg-[#FAF7F2] hover:bg-[#F0E9DF] text-[#30251F] font-semibold shrink-0"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>{editingOrderId === o.id ? 'Close' : 'Assign Rider'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {editingOrderId === o.id && o.orderStatus !== 'DELIVERED' && (
                    <div className="bg-[#FAF7F2] border border-[#E8DFD5] rounded-2xl p-3.5 grid grid-cols-1 sm:grid-cols-5 gap-2.5 items-end">
                      <div>
                        <label className="font-bold text-[#30251F] block mb-1">Fleet</label>
                        <select
                          value={fleetForm.assignedFleet}
                          onChange={(e) => setFleetForm({ ...fleetForm, assignedFleet: e.target.value })}
                          className="w-full px-2.5 py-2 rounded-xl border border-[#E8DFD5] bg-white font-semibold"
                        >
                          <option value="Porter">Porter</option>
                          <option value="Own Rider">Own Rider</option>
                          <option value="Borzo">Borzo</option>
                        </select>
                      </div>
                      <div>
                        <label className="font-bold text-[#30251F] block mb-1">Rider Name</label>
                        <input
                          value={fleetForm.riderName}
                          onChange={(e) => setFleetForm({ ...fleetForm, riderName: e.target.value })}
                          placeholder="e.g. Rahul Verma"
                          className="w-full px-2.5 py-2 rounded-xl border border-[#E8DFD5] bg-white"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-[#30251F] block mb-1">Rider Phone</label>
                        <input
                          value={fleetForm.riderPhone}
                          onChange={(e) => setFleetForm({ ...fleetForm, riderPhone: e.target.value })}
                          placeholder="9876543210"
                          className="w-full px-2.5 py-2 rounded-xl border border-[#E8DFD5] bg-white"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-[#30251F] block mb-1">Porter Tracking URL</label>
                        <input
                          value={fleetForm.trackingUrl}
                          onChange={(e) => setFleetForm({ ...fleetForm, trackingUrl: e.target.value })}
                          placeholder="https://porter.in/track/..."
                          className="w-full px-2.5 py-2 rounded-xl border border-[#E8DFD5] bg-white"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={savingFleet}
                        onClick={() => handleSaveFleet(o.id)}
                        className="px-4 py-2 rounded-xl bg-[#493329] hover:bg-[#30251F] text-white font-bold"
                      >
                        {savingFleet ? 'Saving...' : 'Save Rider'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'zones' && (
        <div className="space-y-6">
          <form onSubmit={handleAddZone} className="bg-white p-5 rounded-2xl border border-[#E8DFD5] grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs items-end">
            <div>
              <label className="font-bold text-[#30251F] block mb-1">Zone Name</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Alambagh" className="w-full px-3 py-2 rounded-xl border border-[#E8DFD5]" />
            </div>
            <div>
              <label className="font-bold text-[#30251F] block mb-1">PIN Codes</label>
              <input required value={pincodes} onChange={(e) => setPincodes(e.target.value)} placeholder="226005" className="w-full px-3 py-2 rounded-xl border border-[#E8DFD5]" />
            </div>
            <div>
              <label className="font-bold text-[#30251F] block mb-1">Delivery Fee (₹)</label>
              <input type="number" value={deliveryCharge} onChange={(e) => setDeliveryCharge(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-[#E8DFD5]" />
            </div>
            <div>
              <label className="font-bold text-[#30251F] block mb-1">Min Order (₹)</label>
              <input type="number" value={minOrderAmount} onChange={(e) => setMinOrderAmount(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-[#E8DFD5]" />
            </div>
            <button type="submit" className="bg-[#493329] text-[#FAF7F2] py-2.5 px-4 rounded-xl font-bold flex items-center justify-center gap-1">
              <Plus className="w-4 h-4" /> Add Zone
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {zones.map((z) => (
              <div key={z.id} className="bg-white p-5 rounded-2xl border border-[#E8DFD5] flex items-center justify-between gap-4">
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#C5A477]" />
                    <span className="font-bold text-sm text-[#30251F]">{z.name}</span>
                    <StatusBadge status={z.isActive ? 'ACTIVE' : 'INACTIVE'} />
                  </div>
                  <p className="text-[#82756D]">PINs: {z.pincodes}</p>
                  <p className="text-[#82756D]">Fee: {z.deliveryCharge === 0 ? 'FREE' : formatPrice(z.deliveryCharge)} • Min: {formatPrice(z.minOrderAmount)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleToggleZone(z)} className="px-3 py-1.5 rounded-xl border border-[#E8DFD5] text-xs font-bold">
                    {z.isActive ? 'Disable' : 'Enable'}
                  </button>
                  <button onClick={() => handleDeleteZone(z.id)} className="p-2 text-[#B65353] hover:bg-[#B65353]/10 rounded-xl">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
