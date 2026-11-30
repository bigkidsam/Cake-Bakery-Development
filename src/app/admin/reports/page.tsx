'use client';

import React, { useState, useEffect } from 'react';
import { Download, BarChart3 } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export default function AdminReportsPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/orders').then((r) => r.json()),
      fetch('/api/admin/analytics').then((r) => r.json()),
    ]).then(([oData, aData]) => {
      if (oData.orders) setOrders(oData.orders);
      if (aData) setAnalytics(aData);
    });
  }, []);

  const exportCSV = () => {
    const headers = ['OrderNumber', 'CustomerName', 'Phone', 'Locality', 'SlotDate', 'SlotWindow', 'PaymentMethod', 'PaymentStatus', 'OrderStatus', 'TotalAmount'];
    const rows = orders.map((o) => [
      o.orderNumber,
      `"${o.customerName}"`,
      o.customerPhone,
      `"${o.locality}"`,
      o.slotDate,
      `"${o.slotWindow}"`,
      o.paymentMethod,
      o.paymentStatus,
      o.orderStatus,
      o.totalAmount,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `anvika-bakers-sales-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const m = analytics?.metrics;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-slate-900">Sales Reports &amp; Financial Breakdown</h1>
          <p className="text-xs text-slate-600">Distinguishes Verified Online Payments, COD Collected, and COD Pending</p>
        </div>
        <button onClick={exportCSV} className="inline-flex items-center gap-2 bg-chocolate text-cream px-5 py-2.5 rounded-xl text-xs font-bold">
          <Download className="w-4 h-4" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {m && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-200">
            <p className="text-xs font-bold text-slate-500 uppercase">Verified Online (Paytm)</p>
            <p className="text-2xl font-black text-emerald-700 mt-1">{formatPrice(m.onlineVerified)}</p>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-slate-200">
            <p className="text-xs font-bold text-slate-500 uppercase">COD Collected</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{formatPrice(m.codCollected)}</p>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-slate-200">
            <p className="text-xs font-bold text-slate-500 uppercase">COD Pending</p>
            <p className="text-2xl font-black text-amber-600 mt-1">{formatPrice(m.codPending)}</p>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-slate-200">
            <p className="text-xs font-bold text-slate-500 uppercase">Cancelled Orders</p>
            <p className="text-2xl font-black text-red-600 mt-1">{m.cancelledOrders}</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-100 font-bold text-sm flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-chocolate" />
          <span>Recent Order Ledger ({orders.length})</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Slot</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 px-4 font-mono font-bold">#{o.orderNumber}</td>
                  <td className="py-3 px-4">{o.customerName} ({o.locality})</td>
                  <td className="py-3 px-4">{o.slotDate} • {o.slotWindow}</td>
                  <td className="py-3 px-4">{o.paymentMethod} ({o.paymentStatus})</td>
                  <td className="py-3 px-4 font-bold">{o.orderStatus}</td>
                  <td className="py-3 px-4 text-right font-bold">{formatPrice(o.totalAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
