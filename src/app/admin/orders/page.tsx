'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  RefreshCw,
  Table2,
  Columns,
  X,
  Truck,
  MessageCircle,
  Printer,
  Download,
  Bot,
  Sparkles,
} from 'lucide-react';
import { StatusBadge, Pagination, ConfirmDialog, EmptyState } from '@/components/ui/Primitives';
import { useToast } from '@/components/ui/Toast';
import { formatPrice, DELIVERY_SLOTS } from '@/lib/utils';

const KANBAN_COLUMNS = [
  { key: 'ORDER_PLACED', label: 'New' },
  { key: 'ORDER_CONFIRMED', label: 'Confirmed' },
  { key: 'BAKING', label: 'Baking' },
  { key: 'DECORATION', label: 'Decoration' },
  { key: 'QUALITY_CHECK', label: 'Quality Check' },
  { key: 'READY_FOR_DISPATCH', label: 'Ready' },
  { key: 'DISPATCHED', label: 'Dispatched' },
  { key: 'DELIVERED', label: 'Delivered' },
];

function OrdersContent() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [slotFilter, setSlotFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Order Detail Drawer
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [internalNoteInput, setInternalNoteInput] = useState('');
  const [assignedFleet, setAssignedFleet] = useState('Porter');
  const [riderName, setRiderName] = useState('');
  const [riderPhone, setRiderPhone] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  const [cancelConfirmId, setCancelConfirmId] = useState<string | null>(null);

  // Kitchen Copilot
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders?status=${statusFilter}&slot=${slotFilter}`);
      const data = await res.json();
      if (data.orders) setOrders(data.orders);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter, slotFilter]);

  const openDrawer = (order: any) => {
    setSelectedOrder(order);
    setInternalNoteInput(order.internalNotes || '');
    setAssignedFleet(order.assignedFleet || 'Porter');
    setRiderName(order.riderName || '');
    setRiderPhone(order.riderPhone || '');
    setTrackingUrl(order.trackingUrl || '');
  };

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderStatus: newStatus }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Status transition failed', 'error');
      return;
    }
    showToast(`Order updated to ${newStatus.replace(/_/g, ' ')}`, 'success');
    if (selectedOrder?.id === orderId) setSelectedOrder(data.order);
    fetchOrders();
  };

  const handleSaveNotesAndRider = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    const res = await fetch(`/api/orders/${selectedOrder.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        internalNotes: internalNoteInput,
        assignedFleet,
        riderName,
        riderPhone,
        trackingUrl,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setSelectedOrder(data.order);
      showToast('Order notes & delivery assignment saved', 'success');
      fetchOrders();
    } else {
      showToast(data.error || 'Update failed', 'error');
    }
  };

  const handleAskCopilot = async (customText?: string) => {
    const text = (customText || aiPrompt).trim();
    if (!text || aiLoading) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/admin-copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: text }),
      });
      const data = await res.json();
      setAiAnswer(data.reply || 'No response');
    } finally {
      setAiLoading(false);
    }
  };

  const filtered = orders.filter((o) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerPhone.includes(q) ||
      o.locality.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      {/* Header & View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-[#30251F]">Order Management</h1>
          <p className="text-xs text-[#82756D]">
            {filtered.length} orders • Server-validated lifecycle &amp; real-time dispatch drawer
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-white border border-[#E8DFD5] rounded-xl p-1 flex items-center">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                viewMode === 'table' ? 'bg-[#493329] text-[#FAF7F2]' : 'text-[#82756D]'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" /> Table
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                viewMode === 'kanban' ? 'bg-[#493329] text-[#FAF7F2]' : 'text-[#82756D]'
              }`}
            >
              <Columns className="w-3.5 h-3.5" /> Kanban
            </button>
          </div>

          <button
            onClick={fetchOrders}
            className="p-2.5 rounded-xl bg-white border border-[#E8DFD5] text-[#30251F] hover:bg-[#FAF7F2]"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Kitchen Copilot Bar */}
      <div className="bg-[#30251F] text-[#FAF7F2] rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#C5A477] shrink-0">
            <Bot className="w-4 h-4" />
            <span>Kitchen Copilot:</span>
          </div>
          <input
            type="text"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAskCopilot()}
            placeholder="Ask about oven queue, missing riders, or today's slots..."
            className="flex-1 px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder-white/50 focus:outline-none"
          />
          <button
            onClick={() => handleAskCopilot()}
            disabled={aiLoading}
            className="bg-[#C5A477] text-[#30251F] px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{aiLoading ? 'Checking...' : 'Ask'}</span>
          </button>
        </div>
        {aiAnswer && (
          <div className="p-3 rounded-xl bg-white/10 text-xs whitespace-pre-line text-[#FAF7F2] flex justify-between items-start gap-3">
            <span>{aiAnswer}</span>
            <button onClick={() => setAiAnswer(null)} className="text-white/60 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8DFD5] flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto no-scrollbar">
          {['ALL', 'ORDER_PLACED', 'ORDER_CONFIRMED', 'BAKING', 'DISPATCHED', 'DELIVERED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-[11px] font-semibold ${
                statusFilter === st ? 'bg-[#493329] text-[#FAF7F2]' : 'text-[#82756D] hover:bg-[#FAF7F2]'
              }`}
            >
              {st.replace(/_/g, ' ')}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={slotFilter}
            onChange={(e) => setSlotFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E8DFD5] bg-[#FAF7F2] text-xs font-medium"
          >
            <option value="ALL">All Slots</option>
            {DELIVERY_SLOTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <div className="relative flex-1 md:w-56">
            <Search className="w-3.5 h-3.5 text-[#82756D] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search #ID, name, phone..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#E8DFD5] text-xs"
            />
          </div>
        </div>
      </div>

      {/* VIEW 1: TABLE VIEW */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-2xl border border-[#E8DFD5] overflow-hidden shadow-sm">
          {paginated.length === 0 ? (
            <EmptyState
              title="No orders found"
              description="Adjust your search or status filter to view orders."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] border-b border-[#E8DFD5] text-[#82756D] uppercase text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Delivery Slot</th>
                    <th className="py-3 px-4">Items</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Payment</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DFD5]">
                  {paginated.map((o) => (
                    <tr key={o.id} className="hover:bg-[#FAF7F2]/60 cursor-pointer" onClick={() => openDrawer(o)}>
                      <td className="py-3 px-4 font-mono font-bold text-[#30251F]">#{o.orderNumber}</td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#30251F]">{o.customerName}</p>
                        <p className="text-[11px] text-[#82756D]">{o.locality} • {o.customerPhone}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium">{o.slotDate}</p>
                        <p className="text-[11px] text-[#82756D]">{o.slotWindow}</p>
                      </td>
                      <td className="py-3 px-4 max-w-[200px] truncate">
                        {o.items?.map((i: any) => `${i.productName} (${i.weight})`).join(', ')}
                      </td>
                      <td className="py-3 px-4 font-bold">{formatPrice(o.totalAmount)}</td>
                      <td className="py-3 px-4">
                        <StatusBadge status={o.paymentStatus} />
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={o.orderStatus} />
                      </td>
                      <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => openDrawer(o)}
                          className="px-3 py-1.5 rounded-lg bg-[#F0E9DF] hover:bg-[#493329] hover:text-[#FAF7F2] text-xs font-semibold transition-colors"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="p-4 border-t border-[#E8DFD5]">
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </div>
      )}

      {/* VIEW 2: KANBAN VIEW */}
      {viewMode === 'kanban' && (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {KANBAN_COLUMNS.map((col) => {
            const colOrders = filtered.filter(
              (o) =>
                o.orderStatus === col.key ||
                (col.key === 'ORDER_PLACED' && o.orderStatus === 'PENDING')
            );
            return (
              <div key={col.key} className="w-72 shrink-0 bg-[#F0E9DF]/60 rounded-2xl border border-[#E8DFD5] p-3 space-y-3">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-[#30251F]">{col.label}</span>
                  <span className="text-[11px] font-bold bg-white px-2 py-0.5 rounded-full border border-[#E8DFD5]">
                    {colOrders.length}
                  </span>
                </div>
                <div className="space-y-2.5 max-h-[65vh] overflow-y-auto">
                  {colOrders.map((o) => (
                    <div
                      key={o.id}
                      onClick={() => openDrawer(o)}
                      className="bg-white p-3.5 rounded-xl border border-[#E8DFD5] hover:border-[#C5A477] cursor-pointer space-y-2 shadow-sm"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-mono font-bold text-xs">#{o.orderNumber}</span>
                        <span className="text-[10px] font-semibold text-[#82756D]">{o.slotWindow}</span>
                      </div>
                      <p className="text-xs font-semibold text-[#30251F] truncate">{o.customerName} ({o.locality})</p>
                      <p className="text-[11px] text-[#82756D] truncate">
                        {o.items?.map((i: any) => i.productName).join(', ')}
                      </p>
                      <div className="flex justify-between items-center pt-1">
                        <span className="text-xs font-bold text-[#493329]">{formatPrice(o.totalAmount)}</span>
                        <StatusBadge status={o.paymentStatus} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ORDER DETAIL DRAWER */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-lg bg-[#FAF7F2] h-full overflow-y-auto shadow-2xl p-6 space-y-6 border-l border-[#E8DFD5]">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8DFD5]">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold font-serif text-[#30251F]">
                    Order #{selectedOrder.orderNumber}
                  </h2>
                  <StatusBadge status={selectedOrder.orderStatus} />
                </div>
                <p className="text-xs text-[#82756D] mt-0.5">
                  {selectedOrder.slotDate} • {selectedOrder.slotWindow}
                </p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-2 rounded-full hover:bg-[#F0E9DF]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer & Address */}
            <div className="bg-white p-4 rounded-2xl border border-[#E8DFD5] space-y-1.5 text-xs">
              <p className="font-bold text-[#30251F]">{selectedOrder.customerName} ({selectedOrder.customerPhone})</p>
              <p className="text-[#82756D]">{selectedOrder.address}, {selectedOrder.locality} - {selectedOrder.pincode}</p>
              <div className="pt-2 flex items-center gap-2">
                <a
                  href={`https://wa.me/91${selectedOrder.customerPhone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                    `Hello ${selectedOrder.customerName}, update regarding Anvika Bakers Order #${selectedOrder.orderNumber}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#477A5B] text-white text-[11px] font-semibold"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Customer
                </a>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E8DFD5] text-[11px] font-semibold"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Slip
                </button>
              </div>
            </div>

            {/* Items & Customization */}
            <div className="bg-white p-4 rounded-2xl border border-[#E8DFD5] space-y-3 text-xs">
              <h3 className="font-bold uppercase tracking-wider text-[10px] text-[#82756D]">Items &amp; Customization</h3>
              {selectedOrder.items?.map((i: any) => (
                <div key={i.id} className="flex justify-between">
                  <div>
                    <p className="font-bold text-[#30251F]">{i.productName}</p>
                    <p className="text-[11px] text-[#82756D]">{i.weight} • Qty {i.quantity} {i.flavor && `• ${i.flavor}`}</p>
                  </div>
                  <span className="font-bold">{formatPrice(i.unitPrice * i.quantity)}</span>
                </div>
              ))}
              {selectedOrder.cakeMessage && (
                <p className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8DFD5] font-serif italic">
                  Message: &ldquo;{selectedOrder.cakeMessage}&rdquo;
                </p>
              )}
              {selectedOrder.photoUrl && (
                <div className="flex items-center gap-3 p-2 rounded-xl bg-[#FAF7F2] border border-[#E8DFD5]">
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden">
                    <Image src={selectedOrder.photoUrl} alt="Uploaded cake photo" fill className="object-cover" />
                  </div>
                  <span className="font-semibold text-[#477A5B]">Uploaded Edible Photo Print</span>
                </div>
              )}
              <div className="pt-2 border-t border-[#E8DFD5] flex justify-between font-bold text-sm">
                <span>Total ({selectedOrder.paymentMethod})</span>
                <span>{formatPrice(selectedOrder.totalAmount)}</span>
              </div>
            </div>

            {/* Workflow Status Transitions */}
            <div className="bg-white p-4 rounded-2xl border border-[#E8DFD5] space-y-3">
              <h3 className="font-bold uppercase tracking-wider text-[10px] text-[#82756D]">Update Order Stage</h3>
              <div className="flex flex-wrap gap-1.5">
                {KANBAN_COLUMNS.map((st) => (
                  <button
                    key={st.key}
                    onClick={() => handleStatusUpdate(selectedOrder.id, st.key)}
                    disabled={selectedOrder.orderStatus === st.key}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border ${
                      selectedOrder.orderStatus === st.key
                        ? 'bg-[#493329] text-white border-[#493329]'
                        : 'bg-[#FAF7F2] border-[#E8DFD5] hover:border-[#C5A477]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
              {selectedOrder.orderStatus !== 'CANCELLED' && selectedOrder.orderStatus !== 'DELIVERED' && (
                <button
                  onClick={() => setCancelConfirmId(selectedOrder.id)}
                  className="text-xs font-semibold text-[#B65353] hover:underline pt-1"
                >
                  Cancel This Order
                </button>
              )}
              {selectedOrder.paymentStatus !== 'REFUNDED' && (
                <button
                  type="button"
                  onClick={async () => {
                    const res = await fetch(`/api/orders/${selectedOrder.id}`, {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ paymentStatus: 'REFUNDED', note: 'Refund processed by Admin' }),
                    });
                    if (res.ok) {
                      const d = await res.json();
                      if (d.order) setSelectedOrder(d.order);
                      showToast('Order marked as REFUNDED & customer emailed', 'success');
                      fetchOrders();
                    }
                  }}
                  className="ml-4 text-xs font-semibold text-emerald-700 hover:underline pt-1 cursor-pointer"
                >
                  Mark Payment Refunded
                </button>
              )}
            </div>

            {/* Delivery Partner & Internal Staff Notes */}
            <form onSubmit={handleSaveNotesAndRider} className="bg-white p-4 rounded-2xl border border-[#E8DFD5] space-y-3 text-xs">
              <h3 className="font-bold uppercase tracking-wider text-[10px] text-[#82756D]">Delivery Assignment &amp; Staff Notes</h3>
              <div className="grid grid-cols-2 gap-2">
                <select value={assignedFleet} onChange={(e) => setAssignedFleet(e.target.value)} className="px-3 py-2 rounded-xl border border-[#E8DFD5] bg-white">
                  <option value="Porter">Porter</option>
                  <option value="Borzo">Borzo</option>
                  <option value="Dunzo">Dunzo</option>
                  <option value="Shadowfax">Shadowfax</option>
                  <option value="In-House">In-House</option>
                </select>
                <input placeholder="Rider Name" value={riderName} onChange={(e) => setRiderName(e.target.value)} className="px-3 py-2 rounded-xl border border-[#E8DFD5]" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Rider Phone" value={riderPhone} onChange={(e) => setRiderPhone(e.target.value)} className="px-3 py-2 rounded-xl border border-[#E8DFD5]" />
                <input placeholder="Tracking Reference / URL" value={trackingUrl} onChange={(e) => setTrackingUrl(e.target.value)} className="px-3 py-2 rounded-xl border border-[#E8DFD5]" />
              </div>
              <textarea
                rows={2}
                placeholder="Internal staff notes (not visible to customer)..."
                value={internalNoteInput}
                onChange={(e) => setInternalNoteInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E8DFD5]"
              />
              <button type="submit" className="w-full bg-[#493329] text-[#FAF7F2] py-2.5 rounded-xl font-bold">
                Save Notes &amp; Delivery Details
              </button>
            </form>

            {/* Status History */}
            {selectedOrder.statusHistory?.length > 0 && (
              <div className="bg-white p-4 rounded-2xl border border-[#E8DFD5] space-y-2 text-xs">
                <h3 className="font-bold uppercase tracking-wider text-[10px] text-[#82756D]">Status Audit Timeline</h3>
                {selectedOrder.statusHistory.map((h: any) => (
                  <div key={h.id} className="flex justify-between text-[11px] py-1 border-b border-[#E8DFD5]/60 last:border-0">
                    <div>
                      <span className="font-bold text-[#30251F]">{h.status.replace(/_/g, ' ')}</span>
                      <span className="text-[#82756D] ml-1.5">({h.changedBy})</span>
                    </div>
                    <span className="text-[#82756D]">
                      {new Date(h.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(cancelConfirmId)}
        title="Cancel Order?"
        message="This will mark the order as CANCELLED and release the delivery slot capacity. This action is logged in the audit trail."
        confirmLabel="Yes, Cancel Order"
        onCancel={() => setCancelConfirmId(null)}
        onConfirm={() => {
          if (cancelConfirmId) handleStatusUpdate(cancelConfirmId, 'CANCELLED');
          setCancelConfirmId(null);
        }}
      />
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-[#82756D]">Loading orders...</div>}>
      <OrdersContent />
    </Suspense>
  );
}
