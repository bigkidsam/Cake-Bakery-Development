'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  ShoppingBag,
  Clock,
  ChefHat,
  Truck,
  Users,
  MessageCircle,
  Calendar,
} from 'lucide-react';
import { StatusBadge, Skeleton } from '@/components/ui/Primitives';
import { formatPrice } from '@/lib/utils';

export default function AdminDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [dateRange, setDateRange] = useState('today');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/analytics').then((r) => r.json()),
      fetch('/api/orders').then((r) => r.json()),
    ])
      .then(([aData, oData]) => {
        setData(aData);
        if (oData.orders) setOrders(oData.orders);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <Skeleton key={n} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const m = data?.metrics || {};
  const bestsellers = data?.bestsellers || [];
  const notifications = data?.notifications || [];

  const todayStr = new Date().toISOString().split('T')[0];
  const todayOrdersCount = orders.filter((o) => o.createdAt?.startsWith(todayStr)).length;
  const readyCount = orders.filter((o) => o.orderStatus === 'READY_FOR_DISPATCH').length;
  const upcomingDeliveries = orders
    .filter((o) => !['DELIVERED', 'CANCELLED'].includes(o.orderStatus))
    .slice(0, 5);

  const kpis = [
    { label: "Today's Revenue", val: formatPrice(m.todayRevenue || 0), icon: TrendingUp, sub: `Total: ${formatPrice(m.totalRevenue || 0)}` },
    { label: "Today's Orders", val: todayOrdersCount, icon: ShoppingBag, sub: `All-time: ${m.totalOrders || 0}` },
    { label: 'Pending Orders', val: m.pendingOrders || 0, icon: Clock, sub: 'Awaiting confirmation' },
    { label: 'In Production', val: m.preparingOrders || 0, icon: ChefHat, sub: 'Baking & decoration' },
    { label: 'Ready Dispatch', val: readyCount, icon: Truck, sub: `${m.dispatchedOrders || 0} out now` },
    { label: 'Total Customers', val: m.totalCustomers || 0, icon: Users, sub: `AOV: ${formatPrice(m.avgOrderValue || 0)}` },
  ];

  return (
    <div className="space-y-8">
      {/* Header & Date Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-[#30251F]">Executive Dashboard</h1>
          <p className="text-xs text-[#82756D]">
            Live patisserie performance, production queue, and verified payment breakdown
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#82756D]" />
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E8DFD5] bg-white text-xs font-semibold text-[#30251F]"
          >
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="month">This Month</option>
          </select>
        </div>
      </div>

      {/* 6 Top KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-white p-4 rounded-2xl border border-[#E8DFD5] shadow-sm space-y-2">
              <div className="flex items-center justify-between text-[#82756D]">
                <span className="text-[10px] font-bold uppercase tracking-wider">{k.label}</span>
                <Icon className="w-4 h-4 text-[#C5A477]" />
              </div>
              <p className="text-xl font-bold text-[#30251F]">{k.val}</p>
              <p className="text-[10px] text-[#82756D]">{k.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Middle Row: Revenue Breakdown & Bestsellers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-[#E8DFD5] space-y-4">
          <h2 className="text-base font-bold font-serif text-[#30251F]">Top-Selling Products</h2>
          {bestsellers.length === 0 ? (
            <p className="text-xs text-[#82756D] py-6">No completed orders recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {bestsellers.map((b: any) => (
                <div key={b.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="truncate pr-2 text-[#30251F]">{b.name}</span>
                    <span className="text-[#493329]">{b.count} sold ({formatPrice(b.revenue)})</span>
                  </div>
                  <div className="w-full h-2 bg-[#F0E9DF] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#493329] rounded-full"
                      style={{ width: `${Math.min(100, (b.count / (bestsellers[0].count || 1)) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#E8DFD5] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold font-serif text-[#30251F]">Upcoming Deliveries</h2>
            <Link href="/admin/delivery" className="text-xs font-semibold text-[#493329] hover:underline">
              Delivery Center
            </Link>
          </div>
          {upcomingDeliveries.length === 0 ? (
            <p className="text-xs text-[#82756D] py-6">No upcoming deliveries in the queue.</p>
          ) : (
            <div className="space-y-2.5">
              {upcomingDeliveries.map((o) => (
                <div key={o.id} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFD5] flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[#30251F]">#{o.orderNumber} • {o.customerName}</p>
                    <p className="text-[11px] text-[#82756D]">{o.slotDate} ({o.slotWindow}) • {o.locality}</p>
                  </div>
                  <StatusBadge status={o.orderStatus} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Notification Activity */}
      <div className="bg-white p-6 rounded-2xl border border-[#E8DFD5] space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold font-serif text-[#30251F] flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-[#477A5B]" />
            <span>Notification Center &amp; Dispatch Logs</span>
          </h2>
          <span className="text-[11px] text-[#82756D]">Latest {notifications.length} events</span>
        </div>
        {notifications.length === 0 ? (
          <p className="text-xs text-[#82756D]">No notifications triggered yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {notifications.slice(0, 6).map((n: any) => (
              <div key={n.id} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFD5] flex justify-between items-start gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-bold text-[#30251F]">{n.channel} → {n.recipient}</p>
                  <p className="text-[11px] text-[#82756D] truncate">{n.payload}</p>
                </div>
                <StatusBadge status={n.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
