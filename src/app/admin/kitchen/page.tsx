'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { ChefHat, RefreshCw, Clock, ArrowRight, CheckSquare, Square } from 'lucide-react';
import { useToast } from '@/components/ui/Toast';

const STAGES = [
  { key: 'ORDER_PLACED', label: 'New Orders', next: 'ORDER_CONFIRMED', nextLabel: 'Confirm Order' },
  { key: 'ORDER_CONFIRMED', label: 'Confirmed', next: 'BAKING', nextLabel: 'Start Baking' },
  { key: 'BAKING', label: 'Active Baking', next: 'DECORATION', nextLabel: 'Move to Decoration' },
  { key: 'DECORATION', label: 'Decoration Queue', next: 'QUALITY_CHECK', nextLabel: 'Quality Check' },
  { key: 'QUALITY_CHECK', label: 'Quality Check', next: 'READY_FOR_DISPATCH', nextLabel: 'Mark Ready' },
  { key: 'READY_FOR_DISPATCH', label: 'Ready for Dispatch', next: null, nextLabel: '' },
];

const CHECKLIST_ITEMS = [
  { key: 'ingredients', label: 'Ingredients prepared' },
  { key: 'baked', label: 'Cake baked' },
  { key: 'decorated', label: 'Decoration completed' },
  { key: 'message', label: 'Message checked' },
  { key: 'quality', label: 'Quality checked' },
  { key: 'packaged', label: 'Packaging completed' },
];

export default function KitchenPanelPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadQueue = async (isManual = false) => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        if (isManual) {
          showToast(data.error || 'Could not refresh queue', 'error');
        }
        return;
      }
      if (data.orders) {
        setOrders(data.orders);
        if (isManual) {
          showToast(`Queue refreshed (${data.orders.length} orders)`, 'success');
        }
      }
    } catch {
      if (isManual) {
        showToast('Network error while refreshing queue', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const advanceStage = async (orderId: string, nextStatus: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderStatus: nextStatus }),
    });
    if (res.ok) {
      showToast(`Moved to ${nextStatus.replace(/_/g, ' ')}`, 'success');
      loadQueue();
    } else {
      const d = await res.json();
      showToast(d.error || 'Could not update stage', 'error');
    }
  };

  const toggleChecklist = async (order: any, key: string) => {
    let current: Record<string, boolean> = {};
    if (order.prepChecklist) {
      try {
        current = JSON.parse(order.prepChecklist);
      } catch {}
    }
    const updated = { ...current, [key]: !current[key] };
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, prepChecklist: JSON.stringify(updated) } : o))
    );
    await fetch(`/api/orders/${order.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prepChecklist: JSON.stringify(updated) }),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#493329] text-[#C5A477] flex items-center justify-center">
            <ChefHat className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-serif text-[#30251F]">
              Kitchen Production Panel (Tablet KDS)
            </h1>
            <p className="text-xs text-[#82756D]">
              Live preparation schedule, checklists, and deadlines for Gomti Nagar kitchen staff
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => loadQueue(true)}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#E8DFD5] text-xs font-bold shadow-sm self-start sm:self-auto cursor-pointer hover:bg-[#FAF7F2] active:scale-[0.98] transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Refreshing...' : 'Refresh Queue'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {STAGES.map((stage) => {
          const stageOrders = orders.filter(
            (o) =>
              o.orderStatus === stage.key ||
              (stage.key === 'ORDER_PLACED' && o.orderStatus === 'PENDING')
          );

          return (
            <div key={stage.key} className="bg-white rounded-2xl border border-[#E8DFD5] p-4 space-y-3 shadow-sm">
              <div className="flex items-center justify-between pb-2 border-b border-[#E8DFD5]">
                <h2 className="text-sm font-bold text-[#30251F]">{stage.label}</h2>
                <span className="text-xs font-bold bg-[#FAF7F2] text-[#493329] px-2.5 py-0.5 rounded-full border border-[#E8DFD5]">
                  {stageOrders.length}
                </span>
              </div>

              {stageOrders.length === 0 ? (
                <p className="text-xs text-[#82756D] py-8 text-center">No orders in {stage.label}</p>
              ) : (
                <div className="space-y-3">
                  {stageOrders.map((ord) => {
                    let checklist: Record<string, boolean> = {};
                    if (ord.prepChecklist) {
                      try {
                        checklist = JSON.parse(ord.prepChecklist);
                      } catch {}
                    }

                    return (
                      <div key={ord.id} className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD5] space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-xs text-[#30251F]">
                            #{ord.orderNumber}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-[#C58C42]/15 text-[#C58C42] px-2.5 py-0.5 rounded-full">
                            <Clock className="w-3 h-3" />
                            {ord.slotDate} • {ord.slotWindow}
                          </span>
                        </div>

                        <div className="text-xs space-y-1.5">
                          {ord.items?.map((i: any) => (
                            <p key={i.id} className="font-bold text-[#30251F]">
                              {i.productName} ({i.weight}) × {i.quantity}
                              {i.flavor && <span className="text-[#493329] font-normal"> • {i.flavor}</span>}
                            </p>
                          ))}
                          {ord.cakeMessage && (
                            <p className="text-[11px] bg-white px-2.5 py-1.5 rounded-xl border border-[#C5A477]/40 font-serif italic text-[#30251F]">
                              Message: &ldquo;{ord.cakeMessage}&rdquo;
                            </p>
                          )}
                          {ord.specialNotes && (
                            <p className="text-[11px] text-[#B65353] font-semibold">
                              Note: {ord.specialNotes}
                            </p>
                          )}
                          {ord.photoUrl && (
                            <div className="flex items-center gap-2 pt-1">
                              <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-[#E8DFD5]">
                                <Image src={ord.photoUrl} alt="Photo print" fill className="object-cover" unoptimized />
                              </div>
                              <span className="text-[10px] font-bold text-[#477A5B]">Edible Photo Print Required</span>
                            </div>
                          )}
                        </div>

                        {/* Interactive 6-Point Preparation Checklist */}
                        <div className="bg-white p-2.5 rounded-xl border border-[#E8DFD5] grid grid-cols-2 gap-1.5">
                          {CHECKLIST_ITEMS.map((item) => {
                            const checked = Boolean(checklist[item.key]);
                            return (
                              <button
                                key={item.key}
                                type="button"
                                onClick={() => toggleChecklist(ord, item.key)}
                                className={`flex items-center gap-1.5 text-[10px] text-left font-medium p-1 rounded ${
                                  checked ? 'text-[#477A5B] line-through' : 'text-[#30251F]'
                                }`}
                              >
                                {checked ? (
                                  <CheckSquare className="w-3.5 h-3.5 text-[#477A5B] shrink-0" />
                                ) : (
                                  <Square className="w-3.5 h-3.5 text-[#82756D] shrink-0" />
                                )}
                                <span className="truncate">{item.label}</span>
                              </button>
                            );
                          })}
                        </div>

                        {stage.next && (
                          <button
                            onClick={() => advanceStage(ord.id, stage.next!)}
                            className="w-full bg-[#493329] hover:bg-[#30251F] text-[#FAF7F2] py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                          >
                            <span>{stage.nextLabel}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
