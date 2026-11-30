'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Cake,
  LayoutDashboard,
  ShoppingBag,
  ChefHat,
  PackagePlus,
  Sparkles,
  MapPin,
  Clock,
  Tag,
  Star,
  BarChart3,
  Settings,
  LogOut,
  ExternalLink,
  Users,
  Shield,
  Bell,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  UserCircle,
} from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [adminUser, setAdminUser] = useState<{ name: string; role: string } | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');

  useEffect(() => {
    if (pathname === '/admin/login') return;
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.admin) setAdminUser(d.admin);
      })
      .catch(() => {});
  }, [pathname]);

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  const navGroups = [
    {
      title: 'Operations',
      items: [
        { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
        { href: '/admin/kitchen', label: 'Kitchen KDS', icon: ChefHat },
        { href: '/admin/delivery', label: 'Delivery Center', icon: MapPin },
        { href: '/admin/slots', label: 'Slot Capacity', icon: Clock },
      ],
    },
    {
      title: 'Catalogue',
      items: [
        { href: '/admin/products', label: 'Products & Pricing', icon: PackagePlus },
        { href: '/admin/addons', label: 'Add-ons & Combos', icon: Sparkles },
      ],
    },
    {
      title: 'CRM & Growth',
      items: [
        { href: '/admin/customers', label: 'Customers CRM', icon: Users },
        { href: '/admin/coupons', label: 'Marketing & Coupons', icon: Tag },
        { href: '/admin/reviews', label: 'Reviews', icon: Star },
      ],
    },
    {
      title: 'Finance & System',
      items: [
        { href: '/admin/reports', label: 'Finance & Reports', icon: BarChart3 },
        { href: '/admin/staff', label: 'Staff & RBAC', icon: Shield },
        { href: '/admin/profile', label: 'My Admin Profile', icon: UserCircle },
        { href: '/admin/settings', label: 'Settings', icon: Settings },
      ],
    },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      router.push(`/admin/orders?q=${encodeURIComponent(globalSearch.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col lg:flex-row font-sans text-[#30251F]">
      {/* Desktop Collapsible SaaS Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-[#30251F] text-[#FAF7F2] shrink-0 border-r border-[#493329] transition-all duration-200 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <img
              src="/images/anvika-logo.jpg"
              alt="Anvika Bakers"
              className="w-9 h-9 rounded-full object-cover border border-[#C5A477]/60 bg-[#FAF7F2] shrink-0"
            />
            {!collapsed && (
              <div className="truncate">
                <p className="font-bold text-sm font-serif leading-tight">Anvika Console</p>
                <p className="text-[10px] text-[#C5A477]">Gomti Nagar Patisserie</p>
              </div>
            )}
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-[#FAF7F2]/60 hover:text-white p-1 rounded-lg"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-5 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              {!collapsed && (
                <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-[#C5A477]/70">
                  {group.title}
                </p>
              )}
              {group.items.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    title={link.label}
                    className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-[#493329] text-[#FAF7F2] shadow-sm'
                        : 'text-[#FAF7F2]/70 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 text-[#C5A477]" />
                    {!collapsed && <span className="truncate">{link.label}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-[#FAF7F2]/70 hover:text-white hover:bg-white/10"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            {!collapsed && <span>View Storefront</span>}
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-[#D8A9A5] hover:bg-white/10"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Right Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top SaaS Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-[#E8DFD5] px-4 sm:px-6 flex items-center justify-between gap-4">
          <form onSubmit={handleSearchSubmit} className="relative w-full max-w-sm hidden sm:block">
            <Search className="w-4 h-4 text-[#82756D] absolute left-3 top-2.5" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search order #ANV, customer, phone..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E8DFD5] bg-[#FAF7F2] text-xs focus:outline-none focus:ring-2 focus:ring-[#C5A477]"
            />
          </form>

          <div className="lg:hidden font-bold font-serif text-sm text-[#30251F]">Anvika Console</div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/kitchen"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F0E9DF] hover:bg-[#E8DFD5] text-xs font-semibold text-[#30251F]"
            >
              <ChefHat className="w-3.5 h-3.5 text-[#493329]" />
              <span>Kitchen View</span>
            </Link>

            <Link
              href="/admin/dashboard"
              className="p-2 rounded-xl border border-[#E8DFD5] text-[#30251F] hover:bg-[#FAF7F2]"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
            </Link>

            {adminUser && (
              <Link
                href="/admin/profile"
                className="hidden sm:flex items-center gap-2 pl-2 border-l border-[#E8DFD5] hover:opacity-80"
              >
                <div className="text-right">
                  <p className="text-xs font-bold text-[#30251F] leading-tight">{adminUser.name}</p>
                  <p className="text-[10px] font-semibold text-[#C5A477]">{adminUser.role}</p>
                </div>
              </Link>
            )}

            <button onClick={handleLogout} className="lg:hidden text-xs font-semibold text-[#B65353]">
              Logout
            </button>
          </div>
        </header>

        {/* Mobile Scrollable Nav */}
        <div className="lg:hidden flex items-center overflow-x-auto px-4 py-2 gap-1.5 bg-[#30251F] text-[#FAF7F2] no-scrollbar">
          {navGroups.flatMap((g) => g.items).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap px-3 py-1 rounded-lg text-[11px] font-medium ${
                pathname === link.href ? 'bg-[#493329] text-white' : 'text-[#FAF7F2]/70'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
