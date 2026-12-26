'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import { StatusBadge, EmptyState, ConfirmDialog, ShopFeedSkeleton } from '@/components/ui/Primitives';
import {
  Profile3DStage,
  Tilt3DCard,
  Profile3DSection,
  DepthNavItem,
  DepthExpandPanel,
  Mobile3DNavDrawer,
} from '@/components/account/Profile3DPrimitives';
import { motion } from 'framer-motion';
import { useToast } from '@/components/ui/Toast';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import {
  User,
  MapPin,
  ShoppingBag,
  Heart,
  Lock,
  LogOut,
  Plus,
  Trash2,
  RotateCcw,
  Bookmark,
  LayoutDashboard,
  Calendar,
  Bell,
  Shield,
  Sliders,
  CheckCircle2,
  Edit2,
  Download,
  Copy,
  Sparkles,
  Menu,
  Eye,
  ChevronUp,
  ChevronRight,
  Gift,
  Search,
  Coins,
  Link2,
  Star,
  MoreHorizontal,
  PlusCircle,
  Globe,
  X,
} from 'lucide-react';

type TabKey =
  | 'overview'
  | 'personal'
  | 'addresses'
  | 'orders'
  | 'wishlist'
  | 'designs'
  | 'calendar'
  | 'preferences'
  | 'notifications'
  | 'security'
  | 'privacy';

export default function CustomerAccountPage() {
  const router = useRouter();
  const { addToCart, setIsCartOpen, refreshCustomer } = useCart();
  const { showToast } = useToast();

  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [questTab, setQuestTab] = useState<'active' | 'ended'>('active');
  const [questIndex, setQuestIndex] = useState(0);
  const [wishlistSheetOpen, setWishlistSheetOpen] = useState(false);

  // Personal Info Form
  const [editingPersonal, setEditingPersonal] = useState(false);
  const [personalForm, setPersonalForm] = useState({
    fullName: '',
    dateOfBirth: '',
    gender: '',
    preferredLanguage: 'English',
    city: 'Lucknow',
    avatarUrl: '',
  });

  // Address Form
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState<string | null>(null);
  const [addrForm, setAddrForm] = useState({
    fullName: '',
    phone: '',
    houseNumber: '',
    street: '',
    landmark: '',
    area: 'Gomti Nagar',
    pincode: '226010',
    addressType: 'HOME',
    isDefault: true,
  });

  // Order Filter
  const [orderFilter, setOrderFilter] = useState('ALL');

  // Celebration Calendar Form
  const [eventForm, setEventForm] = useState({
    eventName: '',
    eventType: 'Birthday',
    eventDate: '',
    reminderDays: 3,
    marketingOptIn: false,
    notes: '',
  });

  // Password Change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Account Deletion Confirmation
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const loadAccount = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/customer/me');
      if (!res.ok) {
        router.push('/login');
        return;
      }
      const data = await res.json();
      setCustomer(data.customer);
      setPersonalForm({
        fullName: data.customer.fullName || '',
        dateOfBirth: data.customer.dateOfBirth || '',
        gender: data.customer.gender || '',
        preferredLanguage: data.customer.preferredLanguage || 'English',
        city: data.customer.city || 'Lucknow',
        avatarUrl: data.customer.avatarUrl || '',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccount();
  }, []);

  const handleLogout = async () => {
    await fetch('/api/customer/logout', { method: 'POST' });
    await refreshCustomer();
    router.push('/');
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (res.ok) {
      setPersonalForm((p) => ({ ...p, avatarUrl: data.url }));
      await fetch('/api/customer/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatarUrl: data.url }),
      });
      showToast('Profile picture updated', 'success');
      loadAccount();
    } else {
      showToast(data.error || 'Upload failed', 'error');
    }
  };

  const handleSavePersonal = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/customer/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(personalForm),
    });
    if (res.ok) {
      setEditingPersonal(false);
      showToast('Personal information saved', 'success');
      await refreshCustomer();
      loadAccount();
    }
  };

  const handleVerifyContact = async (action: 'VERIFY_EMAIL' | 'VERIFY_PHONE') => {
    const res = await fetch('/api/customer/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      showToast(action === 'VERIFY_EMAIL' ? 'Email verified!' : 'Mobile verified!', 'success');
      loadAccount();
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingAddrId ? 'PUT' : 'POST';
    const payload = editingAddrId ? { ...addrForm, id: editingAddrId } : addrForm;
    const res = await fetch('/api/customer/addresses', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setShowAddrForm(false);
      setEditingAddrId(null);
      showToast(editingAddrId ? 'Address updated' : 'Address added', 'success');
      loadAccount();
    }
  };

  const handleDeleteAddress = async (id: string) => {
    await fetch(`/api/customer/addresses?id=${id}`, { method: 'DELETE' });
    showToast('Address removed', 'info');
    loadAccount();
  };

  const handleSetDefaultAddress = async (id: string) => {
    await fetch('/api/customer/addresses', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    showToast('Default address updated', 'success');
    loadAccount();
  };

  const handleReorder = (order: any) => {
    for (const item of order.items || []) {
      addToCart({
        id: `reorder-${item.id}-${Date.now()}`,
        productId: item.productId || '',
        productName: item.productName,
        imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&q=80',
        variantId: '',
        weightLabel: item.weight,
        selectedFlavor: item.flavor || undefined,
        basePrice: item.unitPrice,
        cakeMessage: order.cakeMessage || '',
        selectedAddons: [],
        totalPrice: item.unitPrice * item.quantity,
        quantity: item.quantity,
      });
    }
    showToast(`Order #${order.orderNumber} added to bag`, 'success');
    setIsCartOpen(true);
  };

  const handleReuseDesign = (d: any) => {
    addToCart({
      id: `saved-design-${d.id}-${Date.now()}`,
      productId: 'custom-studio',
      productName: d.title,
      imageUrl: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?w=800&q=80',
      variantId: d.weightLabel,
      weightLabel: d.weightLabel,
      selectedFlavor: d.flavor,
      creamType: d.designStyle,
      basePrice: d.estimatedPrice,
      cakeMessage: d.cakeMessage || '',
      selectedAddons: [],
      totalPrice: d.estimatedPrice,
      quantity: 1,
    });
    showToast(`${d.title} added to bag`, 'success');
    setIsCartOpen(true);
  };

  const handleDuplicateDesign = async (d: any) => {
    const res = await fetch('/api/customer/designs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: `${d.title} (Copy)`,
        occasion: d.occasion,
        weightLabel: d.weightLabel,
        flavor: d.flavor,
        designStyle: d.designStyle,
        decorations: d.decorations,
        cakeMessage: d.cakeMessage,
        estimatedPrice: d.estimatedPrice,
      }),
    });
    if (res.ok) {
      showToast('Design duplicated', 'success');
      loadAccount();
    }
  };

  const handleDeleteDesign = async (id: string) => {
    await fetch(`/api/customer/designs?id=${id}`, { method: 'DELETE' });
    showToast('Design removed', 'info');
    loadAccount();
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/customer/celebrations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(eventForm),
    });
    if (res.ok) {
      setEventForm({ eventName: '', eventType: 'Birthday', eventDate: '', reminderDays: 3, marketingOptIn: false, notes: '' });
      showToast('Celebration added to your calendar', 'success');
      loadAccount();
    }
  };

  const handleDeleteEvent = async (id: string) => {
    await fetch(`/api/customer/celebrations?id=${id}`, { method: 'DELETE' });
    loadAccount();
  };

  const handleUpdatePreferences = async (partial: Record<string, any>) => {
    const res = await fetch('/api/customer/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preferences: partial }),
    });
    if (res.ok) {
      showToast('Preferences saved', 'success');
      loadAccount();
    }
  };

  const handleMarkAllRead = async () => {
    await fetch('/api/customer/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAll: true }),
    });
    loadAccount();
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast('New password and confirmation do not match.', 'error');
      return;
    }
    const res = await fetch('/api/customer/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast('Password updated securely!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      showToast(data.error || 'Could not update password', 'error');
    }
  };

  const handleRevokeOtherSessions = async () => {
    await fetch('/api/customer/sessions', { method: 'DELETE' });
    showToast('All other sessions logged out', 'info');
    loadAccount();
  };

  const handleDownloadData = () => {
    const blob = new Blob([JSON.stringify(customer, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-anvika-data-${customer.id.slice(0, 6)}.json`;
    a.click();
    showToast('Your personal data archive downloaded', 'success');
  };

  const handleRequestDeletion = async () => {
    const res = await fetch('/api/customer/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'REQUEST_DELETION' }),
    });
    const data = await res.json();
    setConfirmDeleteOpen(false);
    showToast(data.message || 'Deletion request logged', 'info');
    loadAccount();
  };

  if (loading || !customer) {
    return (
      <AppShell>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <ShopFeedSkeleton />
        </div>
      </AppShell>
    );
  }

  const activeOrder = customer.orders?.find(
    (o: any) => !['DELIVERED', 'CANCELLED'].includes(o.orderStatus)
  );
  const filteredOrders = (customer.orders || []).filter((o: any) => {
    if (orderFilter === 'ALL') return true;
    if (orderFilter === 'ACTIVE') return !['DELIVERED', 'CANCELLED'].includes(o.orderStatus);
    return o.orderStatus === orderFilter;
  });

  const navGroups: { title: string; items: { id: TabKey; label: string; icon: any }[] }[] = [
    {
      title: 'My Account',
      items: [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'personal', label: 'Personal Info', icon: User },
        { id: 'addresses', label: `My Addresses (${customer.addresses?.length || 0})`, icon: MapPin },
        { id: 'orders', label: `My Orders (${customer.orders?.length || 0})`, icon: ShoppingBag },
        { id: 'wishlist', label: `Wishlist (${customer.wishlist?.length || 0})`, icon: Heart },
        { id: 'designs', label: `Saved Designs (${customer.savedDesigns?.length || 0})`, icon: Bookmark },
      ],
    },
    {
      title: 'My Preferences',
      items: [
        { id: 'calendar', label: 'Celebration Calendar', icon: Calendar },
        { id: 'preferences', label: 'Cake Preferences', icon: Sliders },
        { id: 'notifications', label: 'Notifications', icon: Bell },
      ],
    },
    {
      title: 'Account Security',
      items: [
        { id: 'security', label: 'Login & Security', icon: Lock },
        { id: 'privacy', label: 'Privacy & Deletion', icon: Shield },
      ],
    },
  ];

  const prefs = customer.preferences || {};
  const activeTabLabel =
    navGroups.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label || 'Overview';

  const renderNavContent = (onSelectExtra?: () => void) => (
    <>
      <div className="flex items-center gap-3 pb-4 border-b border-[#E8D9C7]">
        <div className="relative w-12 h-12 rounded-full overflow-hidden bg-[#E8D9C7]/60 border border-[#C6A15B]/50 flex items-center justify-center shrink-0 shadow-inner">
          {customer.avatarUrl ? (
            <Image src={customer.avatarUrl} alt={customer.fullName} fill className="object-cover" unoptimized />
          ) : (
            <span className="font-serif font-bold text-lg text-[#38251F]">
              {customer.fullName.charAt(0)}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold font-serif text-[#38251F] truncate">{customer.fullName}</p>
          <p className="text-[11px] text-[#82756D]">My Anvika Member</p>
        </div>
      </div>

      <div className="space-y-4">
        {navGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-[#C6A15B]">
              {group.title}
            </p>
            <div className="flex flex-col gap-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <DepthNavItem
                    key={item.id}
                    active={activeTab === item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      onSelectExtra?.();
                    }}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </DepthNavItem>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <motion.button
        whileHover={{ x: 2 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleLogout}
        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#B65353] hover:bg-[#B65353]/10 border-t border-[#E8D9C7] pt-3 transition-colors"
      >
        <LogOut className="w-4 h-4" />
        <span>Logout</span>
      </motion.button>
    </>
  );

  return (
    <AppShell>
      <Profile3DStage>
        {/* Mobile Animated Drawer Trigger */}
        <div className="lg:hidden mb-5 flex items-center justify-between bg-white/95 backdrop-blur-sm px-4 py-3 rounded-2xl border border-[#E8D9C7] shadow-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative w-9 h-9 rounded-full overflow-hidden bg-[#E8D9C7]/60 border border-[#C6A15B]/50 flex items-center justify-center shrink-0">
              {customer.avatarUrl ? (
                <Image src={customer.avatarUrl} alt={customer.fullName} fill className="object-cover" unoptimized />
              ) : (
                <span className="font-serif font-bold text-sm text-[#38251F]">
                  {customer.fullName.charAt(0)}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold font-serif text-[#38251F] truncate">{activeTabLabel}</p>
              <p className="text-[10px] text-[#82756D] truncate">{customer.fullName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#38251F] text-[#FFF8EF] text-xs font-semibold shadow-sm"
          >
            <Menu className="w-4 h-4" />
            <span>Menu</span>
          </button>
        </div>

        <Mobile3DNavDrawer
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          title="My Anvika"
        >
          {renderNavContent(() => setMobileMenuOpen(false))}
        </Mobile3DNavDrawer>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" style={{ perspective: '1200px' }}>
          {/* Desktop 3D Layered Sidebar */}
          <Tilt3DCard
            intensity={3}
            elevated
            className="hidden lg:block lg:col-span-3 bg-white/95 backdrop-blur-sm rounded-3xl border border-[#E8D9C7] p-5 space-y-5"
          >
            {renderNavContent()}
          </Tilt3DCard>

          {/* Main Content with 3D Perspective Section Transitions */}
          <div className="lg:col-span-9" style={{ perspective: '1200px' }}>
            <Profile3DSection sectionKey={activeTab}>
              <div className="space-y-6">
            {/* 1. OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <Tilt3DCard intensity={4.5} elevated className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8D9C7]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-[#E8D9C7]/60 border border-[#C6A15B]/50 flex items-center justify-center shrink-0 shadow-md">
                        {customer.avatarUrl ? (
                          <Image src={customer.avatarUrl} alt={customer.fullName} fill className="object-cover" unoptimized />
                        ) : (
                          <span className="font-serif font-bold text-2xl text-[#38251F]">
                            {customer.fullName.charAt(0)}
                          </span>
                        )}
                      </div>
                      <div>
                        <h1 className="text-2xl font-bold font-serif text-[#38251F]">
                          Hello, {customer.fullName.split(' ')[0]}! Welcome to your sweet little corner.
                        </h1>
                        <p className="text-xs text-[#82756D] mt-1">
                          Member since {new Date(customer.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })} • {customer.city}
                        </p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setActiveTab('personal')}
                      className="px-4 py-2 rounded-xl border border-[#E8D9C7] bg-[#FFF8EF] hover:bg-[#E8D9C7]/60 text-xs font-semibold text-[#38251F] self-start sm:self-auto shadow-sm transition-colors"
                    >
                      Edit Profile
                    </motion.button>
                  </div>
                </Tilt3DCard>

                {/* Clickable 3D Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    { label: 'Total Orders', val: customer.orders?.length || 0, sub: 'View order history', tab: 'orders' as TabKey },
                    { label: 'Active Orders', val: activeOrder ? 1 : 0, sub: activeOrder ? `#${activeOrder.orderNumber}` : 'No active order', tab: 'orders' as TabKey },
                    { label: 'Wishlist', val: customer.wishlist?.length || 0, sub: 'Saved favorites', tab: 'wishlist' as TabKey },
                    { label: 'Saved Cake Designs', val: customer.savedDesigns?.length || 0, sub: 'Bespoke studio', tab: 'designs' as TabKey },
                    { label: 'Celebration Reminders', val: customer.celebrations?.length || 0, sub: customer.celebrations?.[0]?.eventName || 'Add special dates', tab: 'calendar' as TabKey },
                    { label: 'Saved Addresses', val: customer.addresses?.length || 0, sub: 'Lucknow delivery', tab: 'addresses' as TabKey },
                  ].map((c) => (
                    <Tilt3DCard
                      as="button"
                      key={c.label}
                      intensity={6.5}
                      onClick={() => setActiveTab(c.tab)}
                      className="bg-white p-5 rounded-2xl border border-[#E8D9C7] hover:border-[#C6A15B] text-left w-full"
                    >
                      <p className="text-xs text-[#82756D]">{c.label}</p>
                      <p className="text-2xl font-bold text-[#38251F] mt-1">{c.val}</p>
                      <p className="text-[11px] text-[#C6A15B] font-medium mt-1 truncate">{c.sub}</p>
                    </Tilt3DCard>
                  ))}
                </div>

                {/* Klarna-style Rewards Club Cards */}
                {(() => {
                  const earnedPoints = Math.min(500, (customer.orders?.length || 0) * 50 + 50);
                  const pct = Math.min(100, Math.round((earnedPoints / 500) * 100));
                  const dashOffset = 150.8 - (150.8 * pct) / 100;
                  return (
                    <div className="space-y-4">
                      <h2 className="text-lg font-bold text-[#111111]">Rewards club</h2>

                      {/* Points Progress Card */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('orders')}
                        className="w-full bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-sm hover:border-neutral-300 transition-colors flex items-center justify-between gap-4 text-left"
                      >
                        <div className="flex items-center gap-4">
                          <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                            <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                              <circle cx="28" cy="28" r="24" fill="none" stroke="#EFEFEF" strokeWidth="4" />
                              <circle
                                cx="28"
                                cy="28"
                                r="24"
                                fill="none"
                                stroke="#F59E0B"
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeDasharray="150.8"
                                strokeDashoffset={dashOffset}
                              />
                            </svg>
                            <div className="absolute w-9 h-9 rounded-full bg-[#FBBF24] text-[#92400E] flex items-center justify-center shadow-inner">
                              <Heart className="w-4 h-4 fill-[#92400E]" />
                            </div>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-neutral-500">Your points</p>
                            <p className="text-2xl font-bold text-[#111111] tracking-tight">
                              {earnedPoints}{' '}
                              <span className="text-lg font-semibold text-neutral-400">/500</span>
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-neutral-400 shrink-0" />
                      </button>

                      {/* 3-Column Quick Action Cards */}
                      <div className="grid grid-cols-3 gap-3">
                        <button
                          type="button"
                          onClick={() => setActiveTab('orders')}
                          className="bg-white rounded-2xl p-4 border border-neutral-200/80 shadow-sm hover:border-neutral-300 flex flex-col items-center gap-2 transition-colors"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
                            <Calendar className="w-5 h-5" />
                          </div>
                          <span className="text-xs font-semibold text-[#111111]">History</span>
                        </button>

                        <Link
                          href="/shop"
                          className="bg-white rounded-2xl p-4 border border-neutral-200/80 shadow-sm hover:border-neutral-300 flex flex-col items-center gap-2 transition-colors"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#E0E7FF] text-[#4338CA] flex items-center justify-center">
                            <Search className="w-5 h-5" />
                          </div>
                          <span className="text-xs font-semibold text-[#111111] text-center">Explore cakes</span>
                        </Link>

                        <Link
                          href="/shop?category=bestseller"
                          className="bg-white rounded-2xl p-4 border border-neutral-200/80 shadow-sm hover:border-neutral-300 flex flex-col items-center gap-2 transition-colors"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center">
                            <Gift className="w-5 h-5" />
                          </div>
                          <span className="text-xs font-semibold text-[#111111] text-center">Your rewards</span>
                        </Link>
                      </div>

                      {/* Pastel Yellow Deal Card */}
                      <div className="bg-[#FDF497] rounded-3xl overflow-hidden grid grid-cols-12 items-center border border-[#F2E674]">
                        <div className="col-span-7 p-5 sm:p-6 space-y-2">
                          <h3 className="text-base sm:text-xl font-bold text-[#111111] leading-tight">
                            Discover today&apos;s top deals.
                          </h3>
                          <p className="text-xs text-neutral-800 leading-relaxed">
                            Order fresh eggless cakes and earn 50 points on every Lucknow celebration.
                          </p>
                          <Link
                            href="/shop"
                            className="inline-block text-xs font-bold text-[#111111] underline underline-offset-4 pt-1"
                          >
                            Shop now
                          </Link>
                        </div>
                        <div className="col-span-5 relative h-full min-h-[140px]">
                          <Image
                            src="/images/hero-cake.jpg"
                            alt="Anvika Bakers Deals"
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      </div>

                      {/* Missions Cards */}
                      <div className="space-y-2.5 pt-1">
                        <h3 className="text-base font-bold text-[#111111]">Missions</h3>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setActiveTab('calendar')}
                            className="text-left space-y-2 group"
                          >
                            <div className="aspect-square sm:aspect-[4/3] rounded-3xl bg-[#A5F3FC] flex items-center justify-center group-hover:scale-[1.02] transition-transform">
                              <div className="w-14 h-12 rounded-2xl bg-[#38BDF8] text-[#0C4A6E] flex items-center justify-center shadow-sm">
                                <Link2 className="w-6 h-6" />
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 text-[11px] font-bold text-[#111111]">
                              <Coins className="w-3.5 h-3.5 text-amber-500" />
                              <span>10 x3</span>
                            </span>
                            <p className="text-xs font-semibold text-[#111111]">
                              Save a celebration reminder
                            </p>
                          </button>

                          <Link href="/custom-cakes" className="text-left space-y-2 group">
                            <div className="aspect-square sm:aspect-[4/3] rounded-3xl bg-[#FEF9C3] flex items-center justify-center group-hover:scale-[1.02] transition-transform">
                              <div className="w-14 h-14 rounded-full bg-[#FBBF24] text-[#92400E] flex items-center justify-center shadow-sm">
                                <Star className="w-7 h-7 fill-[#92400E]" />
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 text-[11px] font-bold text-[#111111]">
                              <Coins className="w-3.5 h-3.5 text-amber-500" />
                              <span>10 x5</span>
                            </span>
                            <p className="text-xs font-semibold text-[#111111]">
                              Design a custom cake
                            </p>
                          </Link>
                        </div>
                      </div>

                      {/* Snoonu-style Quests Carousel & Available Vouchers */}
                      {(() => {
                        const totalSpent = (customer.orders || []).reduce(
                          (sum: number, o: any) => sum + Number(o.totalAmount || 0),
                          0
                        );
                        const activeQuests = [
                          {
                            id: 'q1',
                            badge: '15% off',
                            brand: 'Anvika Celebration',
                            title: 'Grab 15% off on Party Cakes!',
                            desc: 'Spend ₹1,299 on any eggless celebration cake...',
                            bg: 'bg-[#2E8B47]',
                            img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&q=80',
                            target: 1299,
                            current: Math.min(1299, totalSpent),
                            window: 'Valid this month',
                          },
                          {
                            id: 'q2',
                            badge: '₹100 off',
                            brand: 'Lucknow Special',
                            title: 'Unlock ₹100 off on 1kg+ Cakes!',
                            desc: 'Complete 2 orders in Gomti Nagar or Indira Nagar...',
                            bg: 'bg-[#C81E1E]',
                            img: 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?w=400&q=80',
                            target: 2,
                            current: Math.min(2, customer.orders?.length || 0),
                            window: '2 orders target',
                          },
                          {
                            id: 'q3',
                            badge: 'Free',
                            brand: 'Custom Studio',
                            title: 'Free Candles & Banner Add-on!',
                            desc: 'Design a bespoke tiered or photo cake...',
                            bg: 'bg-[#1D6B4E]',
                            img: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?w=400&q=80',
                            target: 1,
                            current: Math.min(1, customer.savedDesigns?.length || 0),
                            window: '1 custom design',
                          },
                        ];
                        const endedQuests = [
                          {
                            id: 'e1',
                            badge: '10% off',
                            brand: 'Welcome Bonus',
                            title: 'First Order Welcome Reward',
                            desc: 'Unlocked automatically on your first Anvika order.',
                            bg: 'bg-neutral-700',
                            img: '/images/hero-cake.jpg',
                            target: 1,
                            current: 1,
                            window: 'Completed',
                          },
                        ];
                        const list = questTab === 'active' ? activeQuests : endedQuests;
                        const safeIdx = questIndex % list.length;
                        const currentQuest = list[safeIdx];
                        const prevQuest = list[(safeIdx - 1 + list.length) % list.length];
                        const nextQuest = list[(safeIdx + 1) % list.length];
                        const questPct = Math.min(
                          100,
                          Math.round((currentQuest.current / Math.max(1, currentQuest.target)) * 100)
                        );

                        return (
                          <div className="bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-sm space-y-5">
                            <div className="flex items-center justify-between">
                              <h3 className="text-lg font-bold text-[#111111]">Quests</h3>
                              <div className="flex items-center gap-2">
                                {(['active', 'ended'] as const).map((t) => (
                                  <button
                                    key={t}
                                    type="button"
                                    onClick={() => {
                                      setQuestTab(t);
                                      setQuestIndex(0);
                                    }}
                                    className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                                      questTab === t
                                        ? 'bg-[#111111] text-white'
                                        : 'bg-neutral-100 text-[#111111] hover:bg-neutral-200'
                                    }`}
                                  >
                                    {t}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Carousel Stage with Peeking Side Cards */}
                            <div className="relative flex items-center justify-center overflow-hidden py-3">
                              {list.length > 1 && (
                                <div className="hidden sm:flex w-44 h-56 rounded-3xl p-4 text-white opacity-75 scale-90 -rotate-3 -mr-8 shrink-0 items-end ${prevQuest.bg}"
                                  style={{ backgroundColor: '#C81E1E' }}
                                >
                                  <p className="text-xs font-bold truncate">{prevQuest.title}</p>
                                </div>
                              )}

                              <div
                                className={`relative z-10 w-full max-w-[290px] ${currentQuest.bg} text-white rounded-3xl p-5 shadow-xl space-y-3 text-center transition-all`}
                              >
                                <div className="relative w-24 h-24 mx-auto">
                                  <div className="relative w-full h-full rounded-2xl overflow-hidden ring-2 ring-white/40 shadow-md">
                                    <Image
                                      src={currentQuest.img}
                                      alt={currentQuest.title}
                                      fill
                                      className="object-cover"
                                      unoptimized
                                    />
                                  </div>
                                  <span className="absolute -right-3 -bottom-1 bg-[#FDE047] text-[#111111] text-[11px] font-black px-2 py-0.5 rounded-lg shadow -rotate-6">
                                    {currentQuest.badge}
                                  </span>
                                </div>

                                <span className="inline-block bg-black/20 text-white text-[11px] font-semibold px-3 py-0.5 rounded-full">
                                  {currentQuest.brand}
                                </span>

                                <h4 className="text-base font-bold leading-snug">
                                  {currentQuest.title}
                                </h4>
                                <p className="text-xs text-white/85 leading-relaxed">
                                  {currentQuest.desc}
                                </p>

                                <div className="space-y-1.5 pt-1">
                                  <div className="h-1.5 w-full rounded-full bg-white/25 overflow-hidden">
                                    <div
                                      className="h-full bg-white rounded-full transition-all duration-300"
                                      style={{ width: `${questPct}%` }}
                                    />
                                  </div>
                                  <div className="flex items-center justify-between text-[11px] text-white/85 font-medium">
                                    <span>{currentQuest.window}</span>
                                    <span>
                                      {currentQuest.current} of {currentQuest.target}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {list.length > 1 && (
                                <div
                                  className="hidden sm:flex w-44 h-56 rounded-3xl p-4 text-white opacity-75 scale-90 rotate-3 -ml-8 shrink-0 items-end justify-end"
                                  style={{ backgroundColor: '#1D6B4E' }}
                                >
                                  <p className="text-xs font-bold truncate">{nextQuest.title}</p>
                                </div>
                              )}

                              {list.length > 1 && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setQuestIndex((i) => (i - 1 + list.length) % list.length)
                                    }
                                    aria-label="Previous quest"
                                    className="absolute left-1 sm:left-4 z-20 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center shadow-md"
                                  >
                                    <ChevronRight className="w-4 h-4 rotate-180" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setQuestIndex((i) => (i + 1) % list.length)}
                                    aria-label="Next quest"
                                    className="absolute right-1 sm:right-4 z-20 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center shadow-md"
                                  >
                                    <ChevronRight className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                            </div>

                            {/* Available Vouchers */}
                            <div className="space-y-2.5 pt-2 border-t border-neutral-100">
                              <h4 className="text-sm font-bold text-[#111111]">Available Vouchers</h4>
                              <div className="space-y-2">
                                {[
                                  { code: 'WELCOME10', label: '10% off first order' },
                                  { code: 'LUCKNOW100', label: '₹100 off above ₹899' },
                                ].map((v) => (
                                  <div
                                    key={v.code}
                                    className="flex items-center justify-between p-3 rounded-2xl bg-[#F8F8FA] border border-neutral-200/70"
                                  >
                                    <div>
                                      <p className="text-xs font-bold text-[#111111]">{v.label}</p>
                                      <p className="text-[11px] font-mono text-neutral-500">{v.code}</p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        navigator.clipboard?.writeText(v.code);
                                        showToast(`Copied ${v.code}`, 'success');
                                      }}
                                      className="px-4 py-1.5 rounded-full bg-neutral-200/80 hover:bg-neutral-300 text-xs font-bold text-[#111111]"
                                    >
                                      Copy
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  );
                })()}

                {/* Active Order Card */}
                {activeOrder ? (
                  <Tilt3DCard intensity={4.5} elevated className="bg-gradient-to-br from-[#FFF8EF] to-[#E8D9C7]/60 p-6 rounded-3xl border border-[#C6A15B]/60">
                    <div className="flex flex-col sm:flex-row justify-between gap-4">
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#38251F]">
                          Active Celebration Order
                        </span>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono font-bold text-base text-[#38251F]">#{activeOrder.orderNumber}</span>
                          <StatusBadge status={activeOrder.orderStatus} />
                          <StatusBadge status={activeOrder.paymentStatus} />
                        </div>
                        <p className="text-xs text-[#38251F]">
                          {activeOrder.items?.[0]?.productName} • Delivery: {activeOrder.slotDate} ({activeOrder.slotWindow})
                        </p>
                      </div>
                      <Link
                        href={`/track/${activeOrder.orderNumber}`}
                        className="bg-[#38251F] text-[#FFF8EF] px-5 py-2.5 rounded-xl text-xs font-bold self-start sm:self-center shadow-md hover:-translate-y-0.5 transition-transform"
                      >
                        Track Order
                      </Link>
                    </div>
                  </Tilt3DCard>
                ) : (
                  <Tilt3DCard intensity={3.5} className="bg-white rounded-3xl border border-[#E8D9C7]">
                    <EmptyState
                      icon={ShoppingBag}
                      title="No active orders right now"
                      description="Planning a birthday or anniversary in Lucknow? Explore our fresh 100% eggless collection."
                      action={
                        <Link href="/shop" className="bg-[#38251F] text-[#FFF8EF] px-5 py-2.5 rounded-xl text-xs font-bold shadow-md hover:-translate-y-0.5 transition-transform inline-block">
                          Shop Cakes
                        </Link>
                      }
                    />
                  </Tilt3DCard>
                )}

                {/* Recent Orders Section */}
                {customer.orders?.length > 0 && (
                  <Tilt3DCard intensity={3} className="bg-white p-6 rounded-3xl border border-[#E8D9C7] space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-bold font-serif text-[#38251F]">Recent Orders</h2>
                      <button
                        onClick={() => setActiveTab('orders')}
                        className="text-xs font-semibold text-[#C6A15B] hover:underline"
                      >
                        View All &rarr;
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {customer.orders.slice(0, 3).map((ord: any) => (
                        <div
                          key={ord.id}
                          className="p-3.5 rounded-2xl bg-[#FFF8EF] border border-[#E8D9C7] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono font-bold text-[#38251F]">#{ord.orderNumber}</span>
                              <StatusBadge status={ord.orderStatus} />
                            </div>
                            <p className="text-[#82756D]">
                              {ord.items?.map((i: any) => `${i.productName} (${i.weight})`).join(', ')}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#38251F]">{formatPrice(ord.totalAmount)}</span>
                            <button
                              onClick={() => handleReorder(ord)}
                              className="px-3 py-1.5 rounded-xl bg-[#38251F] text-[#FFF8EF] font-semibold inline-flex items-center gap-1"
                            >
                              <RotateCcw className="w-3 h-3" /> Reorder
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Tilt3DCard>
                )}

                {/* Quick Actions */}
                <Tilt3DCard intensity={3} className="bg-white p-5 rounded-2xl border border-[#E8D9C7]">
                  <div className="flex flex-wrap gap-2.5">
                    <Link href="/shop" className="px-4 py-2 rounded-xl bg-[#FFF8EF] border border-[#E8D9C7] text-xs font-semibold text-[#38251F] hover:border-[#C6A15B] hover:-translate-y-0.5 transition-all shadow-sm">
                      Explore Cakes
                    </Link>
                    <Link href="/custom-cakes" className="px-4 py-2 rounded-xl bg-[#FFF8EF] border border-[#E8D9C7] text-xs font-semibold text-[#38251F] hover:border-[#C6A15B] hover:-translate-y-0.5 transition-all shadow-sm">
                      Customize a Cake
                    </Link>
                    <button onClick={() => setActiveTab('addresses')} className="px-4 py-2 rounded-xl bg-[#FFF8EF] border border-[#E8D9C7] text-xs font-semibold text-[#38251F] hover:border-[#C6A15B] hover:-translate-y-0.5 transition-all shadow-sm">
                      Manage Addresses
                    </button>
                    <Link href="/contact" className="px-4 py-2 rounded-xl bg-[#FFF8EF] border border-[#E8D9C7] text-xs font-semibold text-[#38251F] hover:border-[#C6A15B] hover:-translate-y-0.5 transition-all shadow-sm">
                      Contact Support
                    </Link>
                  </div>
                </Tilt3DCard>
              </div>
            )}

            {/* 2. PERSONAL INFORMATION */}
            {activeTab === 'personal' && (
              <Tilt3DCard intensity={3} elevated className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8DFD5] space-y-6">
                <div className="flex items-center justify-between border-b border-[#E8DFD5] pb-4">
                  <h2 className="text-xl font-bold font-serif text-[#30251F]">Personal Information</h2>
                  {!editingPersonal && (
                    <motion.button
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setEditingPersonal(true)}
                      className="px-4 py-2 rounded-xl bg-[#493329] text-[#FAF7F2] text-xs font-semibold shadow-sm"
                    >
                      Edit Details
                    </motion.button>
                  )}
                </div>

                {/* Profile Photo Upload */}
                <div className="flex items-center gap-4">
                  <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-[#F0E9DF] border border-[#E8DFD5] flex items-center justify-center">
                    {personalForm.avatarUrl ? (
                      <Image src={personalForm.avatarUrl} alt="Avatar" fill className="object-cover" unoptimized />
                    ) : (
                      <User className="w-7 h-7 text-[#82756D]" />
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleAvatarUpload}
                      className="text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#F0E9DF] file:text-[#30251F] file:font-semibold cursor-pointer"
                    />
                    {personalForm.avatarUrl && (
                      <button
                        type="button"
                        onClick={async () => {
                          setPersonalForm((p) => ({ ...p, avatarUrl: '' }));
                          await fetch('/api/customer/me', {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ avatarUrl: '' }),
                          });
                          loadAccount();
                        }}
                        className="text-[11px] text-[#B65353] font-semibold block"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>
                </div>

                {/* Verified Contact Badges */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD5] text-xs">
                  <div className="space-y-1">
                    <p className="text-[#82756D]">Registered Email</p>
                    <p className="font-bold text-[#30251F]">{customer.email}</p>
                    {customer.emailVerified ? (
                      <span className="inline-flex items-center gap-1 text-[#477A5B] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Email Verified
                      </span>
                    ) : (
                      <button onClick={() => handleVerifyContact('VERIFY_EMAIL')} className="text-[#493329] underline font-semibold">
                        Verify Email Now
                      </button>
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="text-[#82756D]">Mobile Number</p>
                    <p className="font-bold text-[#30251F]">+91 {customer.phone}</p>
                    {customer.phoneVerified ? (
                      <span className="inline-flex items-center gap-1 text-[#477A5B] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mobile Verified
                      </span>
                    ) : (
                      <button onClick={() => handleVerifyContact('VERIFY_PHONE')} className="text-[#493329] underline font-semibold">
                        Verify Mobile Now
                      </button>
                    )}
                  </div>
                </div>

                <form onSubmit={handleSavePersonal} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="font-semibold text-[#30251F] block mb-1">Full Name</label>
                    <input
                      disabled={!editingPersonal}
                      value={personalForm.fullName}
                      onChange={(e) => setPersonalForm({ ...personalForm, fullName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] disabled:bg-[#FAF7F2]"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-[#30251F] block mb-1">Date of Birth</label>
                    <input
                      type="date"
                      disabled={!editingPersonal}
                      value={personalForm.dateOfBirth}
                      onChange={(e) => setPersonalForm({ ...personalForm, dateOfBirth: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] disabled:bg-[#FAF7F2]"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-[#30251F] block mb-1">Gender (Optional)</label>
                    <select
                      disabled={!editingPersonal}
                      value={personalForm.gender}
                      onChange={(e) => setPersonalForm({ ...personalForm, gender: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] bg-white disabled:bg-[#FAF7F2]"
                    >
                      <option value="">Prefer not to say</option>
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-[#30251F] block mb-1">Preferred Language</label>
                    <select
                      disabled={!editingPersonal}
                      value={personalForm.preferredLanguage}
                      onChange={(e) => setPersonalForm({ ...personalForm, preferredLanguage: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] bg-white disabled:bg-[#FAF7F2]"
                    >
                      <option value="English">English</option>
                      <option value="Hindi">Hindi / Hinglish</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-[#30251F] block mb-1">City</label>
                    <input
                      disabled={!editingPersonal}
                      value={personalForm.city}
                      onChange={(e) => setPersonalForm({ ...personalForm, city: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] disabled:bg-[#FAF7F2]"
                    />
                  </div>
                  {editingPersonal && (
                    <div className="sm:col-span-2 flex gap-2 pt-2">
                      <button type="submit" className="bg-[#493329] text-[#FAF7F2] px-5 py-2.5 rounded-xl font-bold shadow-md hover:-translate-y-0.5 transition-transform">
                        Save Changes
                      </button>
                      <button type="button" onClick={() => setEditingPersonal(false)} className="px-5 py-2.5 rounded-xl border border-[#E8DFD5] font-semibold hover:bg-[#FAF7F2] transition-colors">
                        Cancel
                      </button>
                    </div>
                  )}
                </form>
              </Tilt3DCard>
            )}

            {/* 3. ADDRESS BOOK */}
            {activeTab === 'addresses' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold font-serif text-[#30251F]">My Address Book</h2>
                  <button
                    onClick={() => {
                      setEditingAddrId(null);
                      setShowAddrForm(!showAddrForm);
                    }}
                    className="bg-[#493329] text-[#FAF7F2] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Add New Address
                  </button>
                </div>

                <DepthExpandPanel isOpen={showAddrForm}>
                  <Tilt3DCard intensity={2.5} elevated className="bg-white p-6 rounded-3xl border border-[#C6A15B]/50">
                    <form onSubmit={handleSaveAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <input required placeholder="Full Name" value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} className="px-3 py-2.5 rounded-xl border border-[#E8D9C7]" />
                      <input required placeholder="Mobile Number" value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} className="px-3 py-2.5 rounded-xl border border-[#E8D9C7]" />
                      <input required placeholder="House / Flat No." value={addrForm.houseNumber} onChange={(e) => setAddrForm({ ...addrForm, houseNumber: e.target.value })} className="px-3 py-2.5 rounded-xl border border-[#E8D9C7]" />
                      <input required placeholder="Street / Colony" value={addrForm.street} onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })} className="px-3 py-2.5 rounded-xl border border-[#E8D9C7]" />
                      <input placeholder="Landmark" value={addrForm.landmark} onChange={(e) => setAddrForm({ ...addrForm, landmark: e.target.value })} className="px-3 py-2.5 rounded-xl border border-[#E8D9C7]" />
                      <select value={addrForm.area} onChange={(e) => setAddrForm({ ...addrForm, area: e.target.value })} className="px-3 py-2.5 rounded-xl border border-[#E8D9C7] bg-white">
                        <option value="Gomti Nagar">Gomti Nagar</option>
                        <option value="Gomti Nagar Extension">Gomti Nagar Extension</option>
                        <option value="Indira Nagar">Indira Nagar</option>
                        <option value="Chinhat">Chinhat</option>
                      </select>
                      <input required placeholder="PIN Code" value={addrForm.pincode} onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })} className="px-3 py-2.5 rounded-xl border border-[#E8D9C7]" />
                      <select value={addrForm.addressType} onChange={(e) => setAddrForm({ ...addrForm, addressType: e.target.value })} className="px-3 py-2.5 rounded-xl border border-[#E8D9C7] bg-white">
                        <option value="HOME">Home</option>
                        <option value="WORK">Work</option>
                        <option value="OTHER">Other</option>
                      </select>
                      <button type="submit" className="bg-[#38251F] text-[#FFF8EF] py-2.5 rounded-xl font-bold sm:col-span-2 shadow-sm">
                        {editingAddrId ? 'Update Address' : 'Save Address'}
                      </button>
                    </form>
                  </Tilt3DCard>
                </DepthExpandPanel>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {customer.addresses?.map((addr: any) => (
                    <Tilt3DCard key={addr.id} intensity={5.5} className="bg-white p-5 rounded-2xl border border-[#E8DFD5] flex flex-col justify-between gap-3">
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#F0E9DF] text-[#493329]">
                            {addr.addressType}
                          </span>
                          {addr.isDefault && (
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#477A5B]/10 text-[#477A5B]">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="font-bold text-[#30251F] text-sm">{addr.fullName}</p>
                        <p className="text-[#82756D]">
                          {addr.houseNumber}, {addr.street}, {addr.area}, Lucknow - {addr.pincode}
                        </p>
                        <p className="text-[#82756D]">Mobile: {addr.phone}</p>
                      </div>
                      <div className="flex items-center gap-2 pt-2 border-t border-[#E8DFD5]">
                        {!addr.isDefault && (
                          <button onClick={() => handleSetDefaultAddress(addr.id)} className="text-[11px] font-semibold text-[#493329] hover:underline">
                            Set Default
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setEditingAddrId(addr.id);
                            setAddrForm({
                              fullName: addr.fullName,
                              phone: addr.phone,
                              houseNumber: addr.houseNumber,
                              street: addr.street,
                              landmark: addr.landmark || '',
                              area: addr.area,
                              pincode: addr.pincode,
                              addressType: addr.addressType,
                              isDefault: addr.isDefault,
                            });
                            setShowAddrForm(true);
                          }}
                          className="ml-auto text-[#82756D] hover:text-[#30251F] p-1"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDeleteAddress(addr.id)} className="text-[#B65353] p-1">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </Tilt3DCard>
                  ))}
                </div>

                {/* Klarna-style Rewards Club Cards */}
                {(() => {
                  const earnedPoints = Math.min(500, (customer.orders?.length || 0) * 50 + 50);
                  const pct = Math.min(100, Math.round((earnedPoints / 500) * 100));
                  const dashOffset = 150.8 - (150.8 * pct) / 100;
                  return (
                    <div className="space-y-4">
                      <h2 className="text-lg font-bold text-[#111111]">Rewards club</h2>

                      {/* Points Progress Card */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('orders')}
                        className="w-full bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-sm hover:border-neutral-300 transition-colors flex items-center justify-between gap-4 text-left"
                      >
                        <div className="flex items-center gap-4">
                          <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                            <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                              <circle cx="28" cy="28" r="24" fill="none" stroke="#EFEFEF" strokeWidth="4" />
                              <circle
                                cx="28"
                                cy="28"
                                r="24"
                                fill="none"
                                stroke="#F59E0B"
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeDasharray="150.8"
                                strokeDashoffset={dashOffset}
                              />
                            </svg>
                            <div className="absolute w-9 h-9 rounded-full bg-[#FBBF24] text-[#92400E] flex items-center justify-center shadow-inner">
                              <Heart className="w-4 h-4 fill-[#92400E]" />
                            </div>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-neutral-500">Your points</p>
                            <p className="text-2xl font-bold text-[#111111] tracking-tight">
                              {earnedPoints}{' '}
                              <span className="text-lg font-semibold text-neutral-400">/500</span>
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-neutral-400 shrink-0" />
                      </button>

                      {/* 3-Column Quick Action Cards */}
                      <div className="grid grid-cols-3 gap-3">
                        <button
                          type="button"
                          onClick={() => setActiveTab('orders')}
                          className="bg-white rounded-2xl p-4 border border-neutral-200/80 shadow-sm hover:border-neutral-300 flex flex-col items-center gap-2 transition-colors"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
                            <Calendar className="w-5 h-5" />
                          </div>
                          <span className="text-xs font-semibold text-[#111111]">History</span>
                        </button>

                        <Link
                          href="/shop"
                          className="bg-white rounded-2xl p-4 border border-neutral-200/80 shadow-sm hover:border-neutral-300 flex flex-col items-center gap-2 transition-colors"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#E0E7FF] text-[#4338CA] flex items-center justify-center">
                            <Search className="w-5 h-5" />
                          </div>
                          <span className="text-xs font-semibold text-[#111111] text-center">Explore cakes</span>
                        </Link>

                        <Link
                          href="/shop?category=bestseller"
                          className="bg-white rounded-2xl p-4 border border-neutral-200/80 shadow-sm hover:border-neutral-300 flex flex-col items-center gap-2 transition-colors"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center">
                            <Gift className="w-5 h-5" />
                          </div>
                          <span className="text-xs font-semibold text-[#111111] text-center">Your rewards</span>
                        </Link>
                      </div>

                      {/* Pastel Yellow Deal Card */}
                      <div className="bg-[#FDF497] rounded-3xl overflow-hidden grid grid-cols-12 items-center border border-[#F2E674]">
                        <div className="col-span-7 p-5 sm:p-6 space-y-2">
                          <h3 className="text-base sm:text-xl font-bold text-[#111111] leading-tight">
                            Discover today&apos;s top deals.
                          </h3>
                          <p className="text-xs text-neutral-800 leading-relaxed">
                            Order fresh eggless cakes and earn 50 points on every Lucknow celebration.
                          </p>
                          <Link
                            href="/shop"
                            className="inline-block text-xs font-bold text-[#111111] underline underline-offset-4 pt-1"
                          >
                            Shop now
                          </Link>
                        </div>
                        <div className="col-span-5 relative h-full min-h-[140px]">
                          <Image
                            src="/images/hero-cake.jpg"
                            alt="Anvika Bakers Deals"
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      </div>

                      {/* Missions Cards */}
                      <div className="space-y-2.5 pt-1">
                        <h3 className="text-base font-bold text-[#111111]">Missions</h3>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setActiveTab('calendar')}
                            className="text-left space-y-2 group"
                          >
                            <div className="aspect-square sm:aspect-[4/3] rounded-3xl bg-[#A5F3FC] flex items-center justify-center group-hover:scale-[1.02] transition-transform">
                              <div className="w-14 h-12 rounded-2xl bg-[#38BDF8] text-[#0C4A6E] flex items-center justify-center shadow-sm">
                                <Link2 className="w-6 h-6" />
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 text-[11px] font-bold text-[#111111]">
                              <Coins className="w-3.5 h-3.5 text-amber-500" />
                              <span>10 x3</span>
                            </span>
                            <p className="text-xs font-semibold text-[#111111]">
                              Save a celebration reminder
                            </p>
                          </button>

                          <Link href="/custom-cakes" className="text-left space-y-2 group">
                            <div className="aspect-square sm:aspect-[4/3] rounded-3xl bg-[#FEF9C3] flex items-center justify-center group-hover:scale-[1.02] transition-transform">
                              <div className="w-14 h-14 rounded-full bg-[#FBBF24] text-[#92400E] flex items-center justify-center shadow-sm">
                                <Star className="w-7 h-7 fill-[#92400E]" />
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 text-[11px] font-bold text-[#111111]">
                              <Coins className="w-3.5 h-3.5 text-amber-500" />
                              <span>10 x5</span>
                            </span>
                            <p className="text-xs font-semibold text-[#111111]">
                              Design a custom cake
                            </p>
                          </Link>
                        </div>
                      </div>

                      {/* Snoonu-style Quests Carousel & Available Vouchers */}
                      {(() => {
                        const totalSpent = (customer.orders || []).reduce(
                          (sum: number, o: any) => sum + Number(o.totalAmount || 0),
                          0
                        );
                        const activeQuests = [
                          {
                            id: 'q1',
                            badge: '15% off',
                            brand: 'Anvika Celebration',
                            title: 'Grab 15% off on Party Cakes!',
                            desc: 'Spend ₹1,299 on any eggless celebration cake...',
                            bg: 'bg-[#2E8B47]',
                            img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&q=80',
                            target: 1299,
                            current: Math.min(1299, totalSpent),
                            window: 'Valid this month',
                          },
                          {
                            id: 'q2',
                            badge: '₹100 off',
                            brand: 'Lucknow Special',
                            title: 'Unlock ₹100 off on 1kg+ Cakes!',
                            desc: 'Complete 2 orders in Gomti Nagar or Indira Nagar...',
                            bg: 'bg-[#C81E1E]',
                            img: 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?w=400&q=80',
                            target: 2,
                            current: Math.min(2, customer.orders?.length || 0),
                            window: '2 orders target',
                          },
                          {
                            id: 'q3',
                            badge: 'Free',
                            brand: 'Custom Studio',
                            title: 'Free Candles & Banner Add-on!',
                            desc: 'Design a bespoke tiered or photo cake...',
                            bg: 'bg-[#1D6B4E]',
                            img: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?w=400&q=80',
                            target: 1,
                            current: Math.min(1, customer.savedDesigns?.length || 0),
                            window: '1 custom design',
                          },
                        ];
                        const endedQuests = [
                          {
                            id: 'e1',
                            badge: '10% off',
                            brand: 'Welcome Bonus',
                            title: 'First Order Welcome Reward',
                            desc: 'Unlocked automatically on your first Anvika order.',
                            bg: 'bg-neutral-700',
                            img: '/images/hero-cake.jpg',
                            target: 1,
                            current: 1,
                            window: 'Completed',
                          },
                        ];
                        const list = questTab === 'active' ? activeQuests : endedQuests;
                        const safeIdx = questIndex % list.length;
                        const currentQuest = list[safeIdx];
                        const prevQuest = list[(safeIdx - 1 + list.length) % list.length];
                        const nextQuest = list[(safeIdx + 1) % list.length];
                        const questPct = Math.min(
                          100,
                          Math.round((currentQuest.current / Math.max(1, currentQuest.target)) * 100)
                        );

                        return (
                          <div className="bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-sm space-y-5">
                            <div className="flex items-center justify-between">
                              <h3 className="text-lg font-bold text-[#111111]">Quests</h3>
                              <div className="flex items-center gap-2">
                                {(['active', 'ended'] as const).map((t) => (
                                  <button
                                    key={t}
                                    type="button"
                                    onClick={() => {
                                      setQuestTab(t);
                                      setQuestIndex(0);
                                    }}
                                    className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                                      questTab === t
                                        ? 'bg-[#111111] text-white'
                                        : 'bg-neutral-100 text-[#111111] hover:bg-neutral-200'
                                    }`}
                                  >
                                    {t}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Carousel Stage with Peeking Side Cards */}
                            <div className="relative flex items-center justify-center overflow-hidden py-3">
                              {list.length > 1 && (
                                <div className="hidden sm:flex w-44 h-56 rounded-3xl p-4 text-white opacity-75 scale-90 -rotate-3 -mr-8 shrink-0 items-end ${prevQuest.bg}"
                                  style={{ backgroundColor: '#C81E1E' }}
                                >
                                  <p className="text-xs font-bold truncate">{prevQuest.title}</p>
                                </div>
                              )}

                              <div
                                className={`relative z-10 w-full max-w-[290px] ${currentQuest.bg} text-white rounded-3xl p-5 shadow-xl space-y-3 text-center transition-all`}
                              >
                                <div className="relative w-24 h-24 mx-auto">
                                  <div className="relative w-full h-full rounded-2xl overflow-hidden ring-2 ring-white/40 shadow-md">
                                    <Image
                                      src={currentQuest.img}
                                      alt={currentQuest.title}
                                      fill
                                      className="object-cover"
                                      unoptimized
                                    />
                                  </div>
                                  <span className="absolute -right-3 -bottom-1 bg-[#FDE047] text-[#111111] text-[11px] font-black px-2 py-0.5 rounded-lg shadow -rotate-6">
                                    {currentQuest.badge}
                                  </span>
                                </div>

                                <span className="inline-block bg-black/20 text-white text-[11px] font-semibold px-3 py-0.5 rounded-full">
                                  {currentQuest.brand}
                                </span>

                                <h4 className="text-base font-bold leading-snug">
                                  {currentQuest.title}
                                </h4>
                                <p className="text-xs text-white/85 leading-relaxed">
                                  {currentQuest.desc}
                                </p>

                                <div className="space-y-1.5 pt-1">
                                  <div className="h-1.5 w-full rounded-full bg-white/25 overflow-hidden">
                                    <div
                                      className="h-full bg-white rounded-full transition-all duration-300"
                                      style={{ width: `${questPct}%` }}
                                    />
                                  </div>
                                  <div className="flex items-center justify-between text-[11px] text-white/85 font-medium">
                                    <span>{currentQuest.window}</span>
                                    <span>
                                      {currentQuest.current} of {currentQuest.target}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {list.length > 1 && (
                                <div
                                  className="hidden sm:flex w-44 h-56 rounded-3xl p-4 text-white opacity-75 scale-90 rotate-3 -ml-8 shrink-0 items-end justify-end"
                                  style={{ backgroundColor: '#1D6B4E' }}
                                >
                                  <p className="text-xs font-bold truncate">{nextQuest.title}</p>
                                </div>
                              )}

                              {list.length > 1 && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setQuestIndex((i) => (i - 1 + list.length) % list.length)
                                    }
                                    aria-label="Previous quest"
                                    className="absolute left-1 sm:left-4 z-20 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center shadow-md"
                                  >
                                    <ChevronRight className="w-4 h-4 rotate-180" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setQuestIndex((i) => (i + 1) % list.length)}
                                    aria-label="Next quest"
                                    className="absolute right-1 sm:right-4 z-20 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center shadow-md"
                                  >
                                    <ChevronRight className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                            </div>

                            {/* Available Vouchers */}
                            <div className="space-y-2.5 pt-2 border-t border-neutral-100">
                              <h4 className="text-sm font-bold text-[#111111]">Available Vouchers</h4>
                              <div className="space-y-2">
                                {[
                                  { code: 'WELCOME10', label: '10% off first order' },
                                  { code: 'LUCKNOW100', label: '₹100 off above ₹899' },
                                ].map((v) => (
                                  <div
                                    key={v.code}
                                    className="flex items-center justify-between p-3 rounded-2xl bg-[#F8F8FA] border border-neutral-200/70"
                                  >
                                    <div>
                                      <p className="text-xs font-bold text-[#111111]">{v.label}</p>
                                      <p className="text-[11px] font-mono text-neutral-500">{v.code}</p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        navigator.clipboard?.writeText(v.code);
                                        showToast(`Copied ${v.code}`, 'success');
                                      }}
                                      className="px-4 py-1.5 rounded-full bg-neutral-200/80 hover:bg-neutral-300 text-xs font-bold text-[#111111]"
                                    >
                                      Copy
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* 4. MY ORDERS */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-xl font-bold font-serif text-[#30251F]">My Orders</h2>
                  <div className="flex gap-1.5 overflow-x-auto">
                    {['ALL', 'ACTIVE', 'DELIVERED', 'CANCELLED'].map((f) => (
                      <button
                        key={f}
                        onClick={() => setOrderFilter(f)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                          orderFilter === f ? 'bg-[#493329] text-[#FAF7F2]' : 'bg-white border border-[#E8DFD5] text-[#82756D]'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <EmptyState icon={ShoppingBag} title="No orders in this filter" description="Explore our fresh eggless menu to place an order." />
                ) : (
                  filteredOrders.map((ord: any) => {
                    const isExpanded = expandedOrderId === ord.id;
                    return (
                    <Tilt3DCard
                      key={ord.id}
                      intensity={4}
                      elevated={isExpanded}
                      className={`bg-white p-5 rounded-2xl border ${isExpanded ? 'border-[#C6A15B]' : 'border-[#E8D9C7]'}`}
                    >
                      <div className="flex flex-col md:flex-row justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-bold text-sm text-[#38251F]">#{ord.orderNumber}</span>
                            <StatusBadge status={ord.orderStatus} />
                            <StatusBadge status={ord.paymentStatus} />
                          </div>
                          <p className="text-xs text-[#38251F]">
                            {ord.items?.map((i: any) => `${i.productName} (${i.weight})`).join(', ')}
                          </p>
                          <p className="text-[11px] text-[#82756D]">
                            {ord.slotDate} ({ord.slotWindow}) • {ord.locality}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap self-start md:self-center">
                          <span className="text-base font-bold text-[#38251F]">{formatPrice(ord.totalAmount)}</span>
                          <button
                            type="button"
                            onClick={() => setExpandedOrderId(isExpanded ? null : ord.id)}
                            className="px-3 py-2 rounded-xl border border-[#E8D9C7] text-xs font-semibold text-[#38251F] hover:bg-[#FFF8EF] inline-flex items-center gap-1 transition-colors"
                          >
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            <span>{isExpanded ? 'Hide Details' : 'View Details'}</span>
                          </button>
                          <Link href={`/track/${ord.orderNumber}`} className="px-3.5 py-2 rounded-xl border border-[#E8D9C7] text-xs font-semibold hover:bg-[#FFF8EF] transition-colors">
                            Track
                          </Link>
                          <motion.button
                            whileHover={{ y: -1.5, scale: 1.02 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => handleReorder(ord)}
                            className="px-3.5 py-2 rounded-xl bg-[#38251F] text-[#FFF8EF] text-xs font-semibold inline-flex items-center gap-1 shadow-sm"
                          >
                            <RotateCcw className="w-3.5 h-3.5" /> Reorder
                          </motion.button>
                        </div>
                      </div>
                      <DepthExpandPanel isOpen={isExpanded}>
                        <div className="mt-4 pt-4 border-t border-[#E8D9C7] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-[#FFF8EF] p-4 rounded-xl">
                          <div>
                            <p className="text-[10px] uppercase font-bold text-[#C6A15B]">Delivery Address</p>
                            <p className="text-[#38251F] mt-0.5">{ord.addressLine}, {ord.locality}</p>
                          </div>
                          <div>
                            <p className="text-[10px] uppercase font-bold text-[#C6A15B]">Payment Method</p>
                            <p className="text-[#38251F] mt-0.5">{ord.paymentMethod} • {ord.paymentStatus}</p>
                          </div>
                          <div>
                            <p className="text-[10px] uppercase font-bold text-[#C6A15B]">Cake Message</p>
                            <p className="text-[#38251F] italic mt-0.5">{ord.cakeMessage ? `"${ord.cakeMessage}"` : 'No custom message'}</p>
                          </div>
                        </div>
                      </DepthExpandPanel>
                    </Tilt3DCard>
                    );
                  })
                )}
              </div>
            )}

            {/* 5. WISHLIST */}
            {activeTab === 'wishlist' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold font-serif text-[#30251F]">My Wishlist</h2>
                  <button
                    type="button"
                    onClick={() => setWishlistSheetOpen(true)}
                    aria-label="Wishlist options"
                    className="w-9 h-9 rounded-full bg-neutral-100 hover:bg-neutral-200 text-[#111111] flex items-center justify-center transition-colors"
                  >
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>
                {customer.wishlist?.length === 0 ? (
                  <EmptyState icon={Heart} title="Your wishlist is empty" description="Save cakes you love while browsing." />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {customer.wishlist.map((w: any) => (
                      <Tilt3DCard key={w.id} intensity={6} className="bg-white p-4 rounded-2xl border border-[#E8DFD5]">
                        <div className="flex items-center justify-between gap-3">
                          <Link href={`/product/${w.product.slug}`} className="flex items-center gap-3 min-w-0">
                            <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 shadow-sm">
                              <Image src={w.product.imageUrl} alt={w.product.name} fill className="object-cover" unoptimized />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold font-serif text-[#30251F] truncate">{w.product.name}</p>
                              <p className="text-xs font-semibold text-[#493329]">
                                From {formatPrice(Math.min(...w.product.variants.map((v: any) => v.price)))}
                              </p>
                            </div>
                          </Link>
                          <button
                            onClick={async () => {
                              await fetch('/api/customer/wishlist', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ productId: w.productId }),
                              });
                              loadAccount();
                            }}
                            className="text-xs text-[#B65353] p-2 hover:bg-[#B65353]/10 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </Tilt3DCard>
                    ))}
                  </div>
                )}

                {/* Shop-style Wishlist Action Sheet */}
                {wishlistSheetOpen && (
                  <div
                    className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
                    onClick={() => setWishlistSheetOpen(false)}
                  >
                    <div
                      className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 pb-8 shadow-2xl space-y-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold text-[#111111]">Wishlist options</h3>
                        <button
                          type="button"
                          onClick={() => setWishlistSheetOpen(false)}
                          aria-label="Close options"
                          className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 flex items-center justify-center"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-1 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            const items = customer.wishlist || [];
                            if (items.length === 0) {
                              showToast('No saved cakes to add', 'info');
                              setWishlistSheetOpen(false);
                              return;
                            }
                            items.forEach((w: any) => {
                              const v = w.product?.variants?.[0];
                              if (!v) return;
                              addToCart({
                                id: `${w.product.id}-${v.id}-${Date.now()}`,
                                productId: w.product.id,
                                productName: w.product.name,
                                imageUrl: w.product.imageUrl,
                                variantId: v.id,
                                weightLabel: v.weightLabel,
                                basePrice: v.price,
                                cakeMessage: '',
                                selectedAddons: [],
                                totalPrice: v.price,
                                quantity: 1,
                              });
                            });
                            setWishlistSheetOpen(false);
                            showToast(`Added ${items.length} cake(s) to bag`, 'success');
                            setIsCartOpen(true);
                          }}
                          className="w-full flex items-center gap-3.5 py-3 px-2 rounded-xl text-sm font-medium text-[#111111] hover:bg-neutral-50 transition-colors text-left"
                        >
                          <ShoppingBag className="w-5 h-5 text-[#111111]" />
                          <span>Add all saved cakes to bag</span>
                        </button>

                        <Link
                          href="/shop"
                          onClick={() => setWishlistSheetOpen(false)}
                          className="w-full flex items-center gap-3.5 py-3 px-2 rounded-xl text-sm font-medium text-[#111111] hover:bg-neutral-50 transition-colors"
                        >
                          <PlusCircle className="w-5 h-5 text-[#111111]" />
                          <span>Add from patisserie menu</span>
                        </Link>

                        <button
                          type="button"
                          onClick={() => {
                            const names = (customer.wishlist || [])
                              .map((w: any) => w.product?.name)
                              .filter(Boolean)
                              .join(', ');
                            navigator.clipboard?.writeText(
                              names
                                ? `My Anvika Bakers Wishlist: ${names}`
                                : 'Check out Anvika Bakers cakes!'
                            );
                            setWishlistSheetOpen(false);
                            showToast('Wishlist copied to clipboard!', 'success');
                          }}
                          className="w-full flex items-center gap-3.5 py-3 px-2 rounded-xl text-sm font-medium text-[#111111] hover:bg-neutral-50 transition-colors text-left"
                        >
                          <Globe className="w-5 h-5 text-[#111111]" />
                          <span>Share wishlist</span>
                        </button>

                        <button
                          type="button"
                          onClick={async () => {
                            const items = customer.wishlist || [];
                            for (const w of items) {
                              await fetch('/api/customer/wishlist', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ productId: w.productId }),
                              });
                            }
                            setWishlistSheetOpen(false);
                            if (items.length > 0) {
                              showToast('Wishlist cleared', 'info');
                              loadAccount();
                            }
                          }}
                          className="w-full flex items-center gap-3.5 py-3 px-2 rounded-xl text-sm font-medium text-[#DC2626] hover:bg-red-50 transition-colors text-left"
                        >
                          <Trash2 className="w-5 h-5 text-[#DC2626]" />
                          <span>Clear wishlist</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 6. YOUR CAKE COLLECTION (SAVED DESIGNS) */}
            {activeTab === 'designs' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold font-serif text-[#30251F]">Your Cake Collection</h2>
                  <Link href="/custom-cakes" className="bg-[#493329] text-[#FAF7F2] px-4 py-2 rounded-xl text-xs font-semibold">
                    Create New Design
                  </Link>
                </div>
                {customer.savedDesigns?.length === 0 ? (
                  <EmptyState icon={Bookmark} title="No saved cake designs" description="Save bespoke configurations from the 9-Step Custom Cake Studio." />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {customer.savedDesigns.map((d: any) => (
                      <Tilt3DCard key={d.id} intensity={6} className="bg-white p-5 rounded-2xl border border-[#E8DFD5] space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-bold font-serif text-base text-[#30251F]">{d.title}</p>
                            <p className="text-xs text-[#82756D]">{d.weightLabel} • {d.flavor} • {d.designStyle}</p>
                          </div>
                          <span className="font-bold text-sm text-[#493329]">{formatPrice(d.estimatedPrice)}</span>
                        </div>
                        {d.cakeMessage && <p className="text-xs italic text-[#30251F]">&ldquo;{d.cakeMessage}&rdquo;</p>}
                        <div className="flex gap-2">
                          <motion.button
                            whileHover={{ y: -1.5, scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => handleReuseDesign(d)}
                            className="flex-1 bg-[#493329] text-[#FAF7F2] py-2 rounded-xl text-xs font-semibold shadow-sm"
                          >
                            Order Again
                          </motion.button>
                          <button onClick={() => handleDuplicateDesign(d)} className="p-2 rounded-xl border border-[#E8DFD5] text-[#30251F] hover:bg-[#FAF7F2]" title="Duplicate">
                            <Copy className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDeleteDesign(d.id)} className="p-2 rounded-xl border border-[#E8DFD5] text-[#B65353] hover:bg-[#B65353]/10" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </Tilt3DCard>
                    ))}
                  </div>
                )}

                {/* Shop-style Wishlist Action Sheet */}
                {wishlistSheetOpen && (
                  <div
                    className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
                    onClick={() => setWishlistSheetOpen(false)}
                  >
                    <div
                      className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 pb-8 shadow-2xl space-y-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold text-[#111111]">Wishlist options</h3>
                        <button
                          type="button"
                          onClick={() => setWishlistSheetOpen(false)}
                          aria-label="Close options"
                          className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 flex items-center justify-center"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-1 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            const items = customer.wishlist || [];
                            if (items.length === 0) {
                              showToast('No saved cakes to add', 'info');
                              setWishlistSheetOpen(false);
                              return;
                            }
                            items.forEach((w: any) => {
                              const v = w.product?.variants?.[0];
                              if (!v) return;
                              addToCart({
                                id: `${w.product.id}-${v.id}-${Date.now()}`,
                                productId: w.product.id,
                                productName: w.product.name,
                                imageUrl: w.product.imageUrl,
                                variantId: v.id,
                                weightLabel: v.weightLabel,
                                basePrice: v.price,
                                cakeMessage: '',
                                selectedAddons: [],
                                totalPrice: v.price,
                                quantity: 1,
                              });
                            });
                            setWishlistSheetOpen(false);
                            showToast(`Added ${items.length} cake(s) to bag`, 'success');
                            setIsCartOpen(true);
                          }}
                          className="w-full flex items-center gap-3.5 py-3 px-2 rounded-xl text-sm font-medium text-[#111111] hover:bg-neutral-50 transition-colors text-left"
                        >
                          <ShoppingBag className="w-5 h-5 text-[#111111]" />
                          <span>Add all saved cakes to bag</span>
                        </button>

                        <Link
                          href="/shop"
                          onClick={() => setWishlistSheetOpen(false)}
                          className="w-full flex items-center gap-3.5 py-3 px-2 rounded-xl text-sm font-medium text-[#111111] hover:bg-neutral-50 transition-colors"
                        >
                          <PlusCircle className="w-5 h-5 text-[#111111]" />
                          <span>Add from patisserie menu</span>
                        </Link>

                        <button
                          type="button"
                          onClick={() => {
                            const names = (customer.wishlist || [])
                              .map((w: any) => w.product?.name)
                              .filter(Boolean)
                              .join(', ');
                            navigator.clipboard?.writeText(
                              names
                                ? `My Anvika Bakers Wishlist: ${names}`
                                : 'Check out Anvika Bakers cakes!'
                            );
                            setWishlistSheetOpen(false);
                            showToast('Wishlist copied to clipboard!', 'success');
                          }}
                          className="w-full flex items-center gap-3.5 py-3 px-2 rounded-xl text-sm font-medium text-[#111111] hover:bg-neutral-50 transition-colors text-left"
                        >
                          <Globe className="w-5 h-5 text-[#111111]" />
                          <span>Share wishlist</span>
                        </button>

                        <button
                          type="button"
                          onClick={async () => {
                            const items = customer.wishlist || [];
                            for (const w of items) {
                              await fetch('/api/customer/wishlist', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ productId: w.productId }),
                              });
                            }
                            setWishlistSheetOpen(false);
                            if (items.length > 0) {
                              showToast('Wishlist cleared', 'info');
                              loadAccount();
                            }
                          }}
                          className="w-full flex items-center gap-3.5 py-3 px-2 rounded-xl text-sm font-medium text-[#DC2626] hover:bg-red-50 transition-colors text-left"
                        >
                          <Trash2 className="w-5 h-5 text-[#DC2626]" />
                          <span>Clear wishlist</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 7. CELEBRATION CALENDAR */}
            {activeTab === 'calendar' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold font-serif text-[#30251F]">Celebration Calendar</h2>
                  <p className="text-xs text-[#82756D]">Save birthdays, anniversaries, and special dates so you never miss a sweet moment.</p>
                </div>

                <form onSubmit={handleAddEvent} className="bg-white p-5 rounded-2xl border border-[#E8DFD5] grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs items-end">
                  <input required placeholder="Event Name (e.g. Mom's Birthday)" value={eventForm.eventName} onChange={(e) => setEventForm({ ...eventForm, eventName: e.target.value })} className="px-3 py-2.5 rounded-xl border border-[#E8DFD5]" />
                  <select value={eventForm.eventType} onChange={(e) => setEventForm({ ...eventForm, eventType: e.target.value })} className="px-3 py-2.5 rounded-xl border border-[#E8DFD5] bg-white">
                    <option value="Birthday">Birthday</option>
                    <option value="Anniversary">Anniversary</option>
                    <option value="Wedding">Wedding</option>
                    <option value="Other">Other</option>
                  </select>
                  <input type="date" required value={eventForm.eventDate} onChange={(e) => setEventForm({ ...eventForm, eventDate: e.target.value })} className="px-3 py-2.5 rounded-xl border border-[#E8DFD5]" />
                  <select value={eventForm.reminderDays} onChange={(e) => setEventForm({ ...eventForm, reminderDays: Number(e.target.value) })} className="px-3 py-2.5 rounded-xl border border-[#E8DFD5] bg-white">
                    <option value={7}>Remind 7 days before</option>
                    <option value={3}>Remind 3 days before</option>
                    <option value={1}>Remind 1 day before</option>
                  </select>
                  <label className="sm:col-span-3 flex items-center gap-2 text-xs text-[#82756D]">
                    <input type="checkbox" checked={eventForm.marketingOptIn} onChange={(e) => setEventForm({ ...eventForm, marketingOptIn: e.target.checked })} className="accent-[#493329]" />
                    <span>Opt in to receive cake recommendations for this celebration</span>
                  </label>
                  <button type="submit" className="bg-[#493329] text-[#FAF7F2] py-2.5 rounded-xl font-bold">
                    Save Event
                  </button>
                </form>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {customer.celebrations?.map((ev: any) => (
                    <Tilt3DCard key={ev.id} intensity={6} className="bg-white p-4 rounded-2xl border border-[#E8DFD5] text-xs">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-[#C5A477]">{ev.eventType}</span>
                          <p className="font-bold text-sm text-[#30251F]">{ev.eventName}</p>
                          <p className="text-[#82756D]">{ev.eventDate} • Remind {ev.reminderDays}d prior</p>
                        </div>
                        <button onClick={() => handleDeleteEvent(ev.id)} className="text-[#B65353] p-1.5 hover:bg-[#B65353]/10 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </Tilt3DCard>
                  ))}
                </div>

                {/* Klarna-style Rewards Club Cards */}
                {(() => {
                  const earnedPoints = Math.min(500, (customer.orders?.length || 0) * 50 + 50);
                  const pct = Math.min(100, Math.round((earnedPoints / 500) * 100));
                  const dashOffset = 150.8 - (150.8 * pct) / 100;
                  return (
                    <div className="space-y-4">
                      <h2 className="text-lg font-bold text-[#111111]">Rewards club</h2>

                      {/* Points Progress Card */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('orders')}
                        className="w-full bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-sm hover:border-neutral-300 transition-colors flex items-center justify-between gap-4 text-left"
                      >
                        <div className="flex items-center gap-4">
                          <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                            <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                              <circle cx="28" cy="28" r="24" fill="none" stroke="#EFEFEF" strokeWidth="4" />
                              <circle
                                cx="28"
                                cy="28"
                                r="24"
                                fill="none"
                                stroke="#F59E0B"
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeDasharray="150.8"
                                strokeDashoffset={dashOffset}
                              />
                            </svg>
                            <div className="absolute w-9 h-9 rounded-full bg-[#FBBF24] text-[#92400E] flex items-center justify-center shadow-inner">
                              <Heart className="w-4 h-4 fill-[#92400E]" />
                            </div>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-neutral-500">Your points</p>
                            <p className="text-2xl font-bold text-[#111111] tracking-tight">
                              {earnedPoints}{' '}
                              <span className="text-lg font-semibold text-neutral-400">/500</span>
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-neutral-400 shrink-0" />
                      </button>

                      {/* 3-Column Quick Action Cards */}
                      <div className="grid grid-cols-3 gap-3">
                        <button
                          type="button"
                          onClick={() => setActiveTab('orders')}
                          className="bg-white rounded-2xl p-4 border border-neutral-200/80 shadow-sm hover:border-neutral-300 flex flex-col items-center gap-2 transition-colors"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
                            <Calendar className="w-5 h-5" />
                          </div>
                          <span className="text-xs font-semibold text-[#111111]">History</span>
                        </button>

                        <Link
                          href="/shop"
                          className="bg-white rounded-2xl p-4 border border-neutral-200/80 shadow-sm hover:border-neutral-300 flex flex-col items-center gap-2 transition-colors"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#E0E7FF] text-[#4338CA] flex items-center justify-center">
                            <Search className="w-5 h-5" />
                          </div>
                          <span className="text-xs font-semibold text-[#111111] text-center">Explore cakes</span>
                        </Link>

                        <Link
                          href="/shop?category=bestseller"
                          className="bg-white rounded-2xl p-4 border border-neutral-200/80 shadow-sm hover:border-neutral-300 flex flex-col items-center gap-2 transition-colors"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center">
                            <Gift className="w-5 h-5" />
                          </div>
                          <span className="text-xs font-semibold text-[#111111] text-center">Your rewards</span>
                        </Link>
                      </div>

                      {/* Pastel Yellow Deal Card */}
                      <div className="bg-[#FDF497] rounded-3xl overflow-hidden grid grid-cols-12 items-center border border-[#F2E674]">
                        <div className="col-span-7 p-5 sm:p-6 space-y-2">
                          <h3 className="text-base sm:text-xl font-bold text-[#111111] leading-tight">
                            Discover today&apos;s top deals.
                          </h3>
                          <p className="text-xs text-neutral-800 leading-relaxed">
                            Order fresh eggless cakes and earn 50 points on every Lucknow celebration.
                          </p>
                          <Link
                            href="/shop"
                            className="inline-block text-xs font-bold text-[#111111] underline underline-offset-4 pt-1"
                          >
                            Shop now
                          </Link>
                        </div>
                        <div className="col-span-5 relative h-full min-h-[140px]">
                          <Image
                            src="/images/hero-cake.jpg"
                            alt="Anvika Bakers Deals"
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      </div>

                      {/* Missions Cards */}
                      <div className="space-y-2.5 pt-1">
                        <h3 className="text-base font-bold text-[#111111]">Missions</h3>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setActiveTab('calendar')}
                            className="text-left space-y-2 group"
                          >
                            <div className="aspect-square sm:aspect-[4/3] rounded-3xl bg-[#A5F3FC] flex items-center justify-center group-hover:scale-[1.02] transition-transform">
                              <div className="w-14 h-12 rounded-2xl bg-[#38BDF8] text-[#0C4A6E] flex items-center justify-center shadow-sm">
                                <Link2 className="w-6 h-6" />
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 text-[11px] font-bold text-[#111111]">
                              <Coins className="w-3.5 h-3.5 text-amber-500" />
                              <span>10 x3</span>
                            </span>
                            <p className="text-xs font-semibold text-[#111111]">
                              Save a celebration reminder
                            </p>
                          </button>

                          <Link href="/custom-cakes" className="text-left space-y-2 group">
                            <div className="aspect-square sm:aspect-[4/3] rounded-3xl bg-[#FEF9C3] flex items-center justify-center group-hover:scale-[1.02] transition-transform">
                              <div className="w-14 h-14 rounded-full bg-[#FBBF24] text-[#92400E] flex items-center justify-center shadow-sm">
                                <Star className="w-7 h-7 fill-[#92400E]" />
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 text-[11px] font-bold text-[#111111]">
                              <Coins className="w-3.5 h-3.5 text-amber-500" />
                              <span>10 x5</span>
                            </span>
                            <p className="text-xs font-semibold text-[#111111]">
                              Design a custom cake
                            </p>
                          </Link>
                        </div>
                      </div>

                      {/* Snoonu-style Quests Carousel & Available Vouchers */}
                      {(() => {
                        const totalSpent = (customer.orders || []).reduce(
                          (sum: number, o: any) => sum + Number(o.totalAmount || 0),
                          0
                        );
                        const activeQuests = [
                          {
                            id: 'q1',
                            badge: '15% off',
                            brand: 'Anvika Celebration',
                            title: 'Grab 15% off on Party Cakes!',
                            desc: 'Spend ₹1,299 on any eggless celebration cake...',
                            bg: 'bg-[#2E8B47]',
                            img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&q=80',
                            target: 1299,
                            current: Math.min(1299, totalSpent),
                            window: 'Valid this month',
                          },
                          {
                            id: 'q2',
                            badge: '₹100 off',
                            brand: 'Lucknow Special',
                            title: 'Unlock ₹100 off on 1kg+ Cakes!',
                            desc: 'Complete 2 orders in Gomti Nagar or Indira Nagar...',
                            bg: 'bg-[#C81E1E]',
                            img: 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?w=400&q=80',
                            target: 2,
                            current: Math.min(2, customer.orders?.length || 0),
                            window: '2 orders target',
                          },
                          {
                            id: 'q3',
                            badge: 'Free',
                            brand: 'Custom Studio',
                            title: 'Free Candles & Banner Add-on!',
                            desc: 'Design a bespoke tiered or photo cake...',
                            bg: 'bg-[#1D6B4E]',
                            img: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?w=400&q=80',
                            target: 1,
                            current: Math.min(1, customer.savedDesigns?.length || 0),
                            window: '1 custom design',
                          },
                        ];
                        const endedQuests = [
                          {
                            id: 'e1',
                            badge: '10% off',
                            brand: 'Welcome Bonus',
                            title: 'First Order Welcome Reward',
                            desc: 'Unlocked automatically on your first Anvika order.',
                            bg: 'bg-neutral-700',
                            img: '/images/hero-cake.jpg',
                            target: 1,
                            current: 1,
                            window: 'Completed',
                          },
                        ];
                        const list = questTab === 'active' ? activeQuests : endedQuests;
                        const safeIdx = questIndex % list.length;
                        const currentQuest = list[safeIdx];
                        const prevQuest = list[(safeIdx - 1 + list.length) % list.length];
                        const nextQuest = list[(safeIdx + 1) % list.length];
                        const questPct = Math.min(
                          100,
                          Math.round((currentQuest.current / Math.max(1, currentQuest.target)) * 100)
                        );

                        return (
                          <div className="bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-sm space-y-5">
                            <div className="flex items-center justify-between">
                              <h3 className="text-lg font-bold text-[#111111]">Quests</h3>
                              <div className="flex items-center gap-2">
                                {(['active', 'ended'] as const).map((t) => (
                                  <button
                                    key={t}
                                    type="button"
                                    onClick={() => {
                                      setQuestTab(t);
                                      setQuestIndex(0);
                                    }}
                                    className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                                      questTab === t
                                        ? 'bg-[#111111] text-white'
                                        : 'bg-neutral-100 text-[#111111] hover:bg-neutral-200'
                                    }`}
                                  >
                                    {t}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Carousel Stage with Peeking Side Cards */}
                            <div className="relative flex items-center justify-center overflow-hidden py-3">
                              {list.length > 1 && (
                                <div className="hidden sm:flex w-44 h-56 rounded-3xl p-4 text-white opacity-75 scale-90 -rotate-3 -mr-8 shrink-0 items-end ${prevQuest.bg}"
                                  style={{ backgroundColor: '#C81E1E' }}
                                >
                                  <p className="text-xs font-bold truncate">{prevQuest.title}</p>
                                </div>
                              )}

                              <div
                                className={`relative z-10 w-full max-w-[290px] ${currentQuest.bg} text-white rounded-3xl p-5 shadow-xl space-y-3 text-center transition-all`}
                              >
                                <div className="relative w-24 h-24 mx-auto">
                                  <div className="relative w-full h-full rounded-2xl overflow-hidden ring-2 ring-white/40 shadow-md">
                                    <Image
                                      src={currentQuest.img}
                                      alt={currentQuest.title}
                                      fill
                                      className="object-cover"
                                      unoptimized
                                    />
                                  </div>
                                  <span className="absolute -right-3 -bottom-1 bg-[#FDE047] text-[#111111] text-[11px] font-black px-2 py-0.5 rounded-lg shadow -rotate-6">
                                    {currentQuest.badge}
                                  </span>
                                </div>

                                <span className="inline-block bg-black/20 text-white text-[11px] font-semibold px-3 py-0.5 rounded-full">
                                  {currentQuest.brand}
                                </span>

                                <h4 className="text-base font-bold leading-snug">
                                  {currentQuest.title}
                                </h4>
                                <p className="text-xs text-white/85 leading-relaxed">
                                  {currentQuest.desc}
                                </p>

                                <div className="space-y-1.5 pt-1">
                                  <div className="h-1.5 w-full rounded-full bg-white/25 overflow-hidden">
                                    <div
                                      className="h-full bg-white rounded-full transition-all duration-300"
                                      style={{ width: `${questPct}%` }}
                                    />
                                  </div>
                                  <div className="flex items-center justify-between text-[11px] text-white/85 font-medium">
                                    <span>{currentQuest.window}</span>
                                    <span>
                                      {currentQuest.current} of {currentQuest.target}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {list.length > 1 && (
                                <div
                                  className="hidden sm:flex w-44 h-56 rounded-3xl p-4 text-white opacity-75 scale-90 rotate-3 -ml-8 shrink-0 items-end justify-end"
                                  style={{ backgroundColor: '#1D6B4E' }}
                                >
                                  <p className="text-xs font-bold truncate">{nextQuest.title}</p>
                                </div>
                              )}

                              {list.length > 1 && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setQuestIndex((i) => (i - 1 + list.length) % list.length)
                                    }
                                    aria-label="Previous quest"
                                    className="absolute left-1 sm:left-4 z-20 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center shadow-md"
                                  >
                                    <ChevronRight className="w-4 h-4 rotate-180" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setQuestIndex((i) => (i + 1) % list.length)}
                                    aria-label="Next quest"
                                    className="absolute right-1 sm:right-4 z-20 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center shadow-md"
                                  >
                                    <ChevronRight className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                            </div>

                            {/* Available Vouchers */}
                            <div className="space-y-2.5 pt-2 border-t border-neutral-100">
                              <h4 className="text-sm font-bold text-[#111111]">Available Vouchers</h4>
                              <div className="space-y-2">
                                {[
                                  { code: 'WELCOME10', label: '10% off first order' },
                                  { code: 'LUCKNOW100', label: '₹100 off above ₹899' },
                                ].map((v) => (
                                  <div
                                    key={v.code}
                                    className="flex items-center justify-between p-3 rounded-2xl bg-[#F8F8FA] border border-neutral-200/70"
                                  >
                                    <div>
                                      <p className="text-xs font-bold text-[#111111]">{v.label}</p>
                                      <p className="text-[11px] font-mono text-neutral-500">{v.code}</p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        navigator.clipboard?.writeText(v.code);
                                        showToast(`Copied ${v.code}`, 'success');
                                      }}
                                      className="px-4 py-1.5 rounded-full bg-neutral-200/80 hover:bg-neutral-300 text-xs font-bold text-[#111111]"
                                    >
                                      Copy
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* 8. CAKE PREFERENCES */}
            {activeTab === 'preferences' && (
              <Tilt3DCard intensity={3} elevated className="bg-white p-6 rounded-3xl border border-[#E8DFD5] space-y-4 text-xs">
                <h2 className="text-xl font-bold font-serif text-[#30251F]">Cake Preferences</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold block mb-1">Favorite Flavors</label>
                    <input
                      defaultValue={prefs.favoriteFlavors || ''}
                      onBlur={(e) => handleUpdatePreferences({ favoriteFlavors: e.target.value })}
                      placeholder="e.g. Belgian Chocolate, Lotus Biscoff"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5]"
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Preferred Cake Size</label>
                    <select
                      value={prefs.preferredSizes || '1kg'}
                      onChange={(e) => handleUpdatePreferences({ preferredSizes: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] bg-white"
                    >
                      <option value="500g">500g</option>
                      <option value="1kg">1kg</option>
                      <option value="1.5kg">1.5kg</option>
                      <option value="2kg">2kg</option>
                      <option value="Bento">Bento Mini</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Sweetness Level</label>
                    <select
                      value={prefs.sweetnessLevel || 'Balanced'}
                      onChange={(e) => handleUpdatePreferences({ sweetnessLevel: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5] bg-white"
                    >
                      <option value="Lightly Sweet">Lightly Sweet</option>
                      <option value="Balanced">Balanced</option>
                      <option value="Rich & Indulgent">Rich &amp; Indulgent</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Preferred Decoration Style</label>
                    <input
                      defaultValue={prefs.decorationStyle || 'Classic Buttercream'}
                      onBlur={(e) => handleUpdatePreferences({ decorationStyle: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5]"
                    />
                  </div>
                </div>
              </Tilt3DCard>
            )}

            {/* 9. NOTIFICATIONS */}
            {activeTab === 'notifications' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold font-serif text-[#30251F]">Notification Center</h2>
                  <button onClick={handleMarkAllRead} className="text-xs font-semibold text-[#493329] underline">
                    Mark all as read
                  </button>
                </div>
                {customer.notifications?.length === 0 ? (
                  <EmptyState icon={Bell} title="No notifications yet" description="Order confirmations, kitchen updates, and account alerts appear here." />
                ) : (
                  <div className="space-y-2.5">
                    {customer.notifications.map((n: any) => (
                      <Tilt3DCard
                        key={n.id}
                        intensity={3.5}
                        elevated={!n.isRead}
                        className={`p-4 rounded-2xl border text-xs ${n.isRead ? 'bg-white border-[#E8DFD5]' : 'bg-[#F0E9DF] border-[#C5A477]'}`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] font-bold uppercase text-[#C5A477]">{n.category}</span>
                            <p className="font-bold text-[#30251F]">{n.title}</p>
                            <p className="text-[#82756D]">{n.message}</p>
                          </div>
                          <span className="text-[10px] text-[#82756D]">{new Date(n.createdAt).toLocaleDateString('en-IN')}</span>
                        </div>
                      </Tilt3DCard>
                    ))}
                  </div>
                )}

                {/* Shop-style Wishlist Action Sheet */}
                {wishlistSheetOpen && (
                  <div
                    className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
                    onClick={() => setWishlistSheetOpen(false)}
                  >
                    <div
                      className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 pb-8 shadow-2xl space-y-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold text-[#111111]">Wishlist options</h3>
                        <button
                          type="button"
                          onClick={() => setWishlistSheetOpen(false)}
                          aria-label="Close options"
                          className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 flex items-center justify-center"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-1 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            const items = customer.wishlist || [];
                            if (items.length === 0) {
                              showToast('No saved cakes to add', 'info');
                              setWishlistSheetOpen(false);
                              return;
                            }
                            items.forEach((w: any) => {
                              const v = w.product?.variants?.[0];
                              if (!v) return;
                              addToCart({
                                id: `${w.product.id}-${v.id}-${Date.now()}`,
                                productId: w.product.id,
                                productName: w.product.name,
                                imageUrl: w.product.imageUrl,
                                variantId: v.id,
                                weightLabel: v.weightLabel,
                                basePrice: v.price,
                                cakeMessage: '',
                                selectedAddons: [],
                                totalPrice: v.price,
                                quantity: 1,
                              });
                            });
                            setWishlistSheetOpen(false);
                            showToast(`Added ${items.length} cake(s) to bag`, 'success');
                            setIsCartOpen(true);
                          }}
                          className="w-full flex items-center gap-3.5 py-3 px-2 rounded-xl text-sm font-medium text-[#111111] hover:bg-neutral-50 transition-colors text-left"
                        >
                          <ShoppingBag className="w-5 h-5 text-[#111111]" />
                          <span>Add all saved cakes to bag</span>
                        </button>

                        <Link
                          href="/shop"
                          onClick={() => setWishlistSheetOpen(false)}
                          className="w-full flex items-center gap-3.5 py-3 px-2 rounded-xl text-sm font-medium text-[#111111] hover:bg-neutral-50 transition-colors"
                        >
                          <PlusCircle className="w-5 h-5 text-[#111111]" />
                          <span>Add from patisserie menu</span>
                        </Link>

                        <button
                          type="button"
                          onClick={() => {
                            const names = (customer.wishlist || [])
                              .map((w: any) => w.product?.name)
                              .filter(Boolean)
                              .join(', ');
                            navigator.clipboard?.writeText(
                              names
                                ? `My Anvika Bakers Wishlist: ${names}`
                                : 'Check out Anvika Bakers cakes!'
                            );
                            setWishlistSheetOpen(false);
                            showToast('Wishlist copied to clipboard!', 'success');
                          }}
                          className="w-full flex items-center gap-3.5 py-3 px-2 rounded-xl text-sm font-medium text-[#111111] hover:bg-neutral-50 transition-colors text-left"
                        >
                          <Globe className="w-5 h-5 text-[#111111]" />
                          <span>Share wishlist</span>
                        </button>

                        <button
                          type="button"
                          onClick={async () => {
                            const items = customer.wishlist || [];
                            for (const w of items) {
                              await fetch('/api/customer/wishlist', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ productId: w.productId }),
                              });
                            }
                            setWishlistSheetOpen(false);
                            if (items.length > 0) {
                              showToast('Wishlist cleared', 'info');
                              loadAccount();
                            }
                          }}
                          className="w-full flex items-center gap-3.5 py-3 px-2 rounded-xl text-sm font-medium text-[#DC2626] hover:bg-red-50 transition-colors text-left"
                        >
                          <Trash2 className="w-5 h-5 text-[#DC2626]" />
                          <span>Clear wishlist</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 10. LOGIN & SECURITY */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <Tilt3DCard intensity={3} elevated className="bg-white p-6 rounded-3xl border border-[#E8DFD5] space-y-4">
                  <h2 className="text-xl font-bold font-serif text-[#30251F]">Change Password</h2>
                  <form onSubmit={handleChangePassword} className="max-w-md space-y-3 text-xs">
                    <input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Current Password" className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5]" />
                    <input type="password" required minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New Password (min 6 chars)" className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5]" />
                    <input type="password" required minLength={6} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm New Password" className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD5]" />
                    <motion.button
                      whileHover={{ y: -1.5, scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      className="bg-[#493329] text-[#FAF7F2] px-5 py-2.5 rounded-xl font-bold shadow-md"
                    >
                      Update Password
                    </motion.button>
                  </form>
                </Tilt3DCard>

                <Tilt3DCard intensity={3} className="bg-white p-6 rounded-3xl border border-[#E8DFD5] space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold font-serif text-[#30251F]">Active Sessions</h3>
                    <button onClick={handleRevokeOtherSessions} className="text-xs font-semibold text-[#B65353] hover:underline">
                      Log Out Other Sessions
                    </button>
                  </div>
                  {customer.sessions?.length === 0 ? (
                    <p className="text-xs text-[#82756D]">Current browser session active.</p>
                  ) : (
                    <div className="space-y-2">
                      {customer.sessions.map((s: any) => (
                        <div key={s.id} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFD5] flex justify-between text-xs">
                          <div>
                            <p className="font-bold text-[#30251F]">{s.deviceInfo} • {s.location}</p>
                            <p className="text-[11px] text-[#82756D] truncate max-w-md">{s.browser}</p>
                          </div>
                          <StatusBadge status="ACTIVE" />
                        </div>
                      ))}
                    </div>
                  )}
                </Tilt3DCard>
              </div>
            )}

            {/* 11. PRIVACY & ACCOUNT DELETION */}
            {activeTab === 'privacy' && (
              <Tilt3DCard intensity={3} elevated className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8DFD5] space-y-6 text-xs">
                <h2 className="text-xl font-bold font-serif text-[#30251F]">Privacy &amp; Communication Consent</h2>
                <div className="space-y-3">
                  {[
                    { key: 'emailPromos', label: 'Promotional Emails & Festival Offers' },
                    { key: 'whatsappPromos', label: 'WhatsApp Promotional Updates' },
                    { key: 'smsPromos', label: 'SMS Offer Alerts' },
                    { key: 'personalizationOptIn', label: 'Personalized Cake Recommendations' },
                    { key: 'birthdayReminders', label: 'Celebration Calendar Reminders' },
                  ].map((item) => (
                    <label key={item.key} className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DFD5] cursor-pointer hover:border-[#C5A477] transition-colors">
                      <span className="font-semibold text-[#30251F]">{item.label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(prefs[item.key])}
                        onChange={(e) => handleUpdatePreferences({ [item.key]: e.target.checked })}
                        className="w-4 h-4 accent-[#493329]"
                      />
                    </label>
                  ))}
                </div>

                {/* Klarna-style Rewards Club Cards */}
                {(() => {
                  const earnedPoints = Math.min(500, (customer.orders?.length || 0) * 50 + 50);
                  const pct = Math.min(100, Math.round((earnedPoints / 500) * 100));
                  const dashOffset = 150.8 - (150.8 * pct) / 100;
                  return (
                    <div className="space-y-4">
                      <h2 className="text-lg font-bold text-[#111111]">Rewards club</h2>

                      {/* Points Progress Card */}
                      <button
                        type="button"
                        onClick={() => setActiveTab('orders')}
                        className="w-full bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-sm hover:border-neutral-300 transition-colors flex items-center justify-between gap-4 text-left"
                      >
                        <div className="flex items-center gap-4">
                          <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                            <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                              <circle cx="28" cy="28" r="24" fill="none" stroke="#EFEFEF" strokeWidth="4" />
                              <circle
                                cx="28"
                                cy="28"
                                r="24"
                                fill="none"
                                stroke="#F59E0B"
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeDasharray="150.8"
                                strokeDashoffset={dashOffset}
                              />
                            </svg>
                            <div className="absolute w-9 h-9 rounded-full bg-[#FBBF24] text-[#92400E] flex items-center justify-center shadow-inner">
                              <Heart className="w-4 h-4 fill-[#92400E]" />
                            </div>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-neutral-500">Your points</p>
                            <p className="text-2xl font-bold text-[#111111] tracking-tight">
                              {earnedPoints}{' '}
                              <span className="text-lg font-semibold text-neutral-400">/500</span>
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-neutral-400 shrink-0" />
                      </button>

                      {/* 3-Column Quick Action Cards */}
                      <div className="grid grid-cols-3 gap-3">
                        <button
                          type="button"
                          onClick={() => setActiveTab('orders')}
                          className="bg-white rounded-2xl p-4 border border-neutral-200/80 shadow-sm hover:border-neutral-300 flex flex-col items-center gap-2 transition-colors"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
                            <Calendar className="w-5 h-5" />
                          </div>
                          <span className="text-xs font-semibold text-[#111111]">History</span>
                        </button>

                        <Link
                          href="/shop"
                          className="bg-white rounded-2xl p-4 border border-neutral-200/80 shadow-sm hover:border-neutral-300 flex flex-col items-center gap-2 transition-colors"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#E0E7FF] text-[#4338CA] flex items-center justify-center">
                            <Search className="w-5 h-5" />
                          </div>
                          <span className="text-xs font-semibold text-[#111111] text-center">Explore cakes</span>
                        </Link>

                        <Link
                          href="/shop?category=bestseller"
                          className="bg-white rounded-2xl p-4 border border-neutral-200/80 shadow-sm hover:border-neutral-300 flex flex-col items-center gap-2 transition-colors"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center">
                            <Gift className="w-5 h-5" />
                          </div>
                          <span className="text-xs font-semibold text-[#111111] text-center">Your rewards</span>
                        </Link>
                      </div>

                      {/* Pastel Yellow Deal Card */}
                      <div className="bg-[#FDF497] rounded-3xl overflow-hidden grid grid-cols-12 items-center border border-[#F2E674]">
                        <div className="col-span-7 p-5 sm:p-6 space-y-2">
                          <h3 className="text-base sm:text-xl font-bold text-[#111111] leading-tight">
                            Discover today&apos;s top deals.
                          </h3>
                          <p className="text-xs text-neutral-800 leading-relaxed">
                            Order fresh eggless cakes and earn 50 points on every Lucknow celebration.
                          </p>
                          <Link
                            href="/shop"
                            className="inline-block text-xs font-bold text-[#111111] underline underline-offset-4 pt-1"
                          >
                            Shop now
                          </Link>
                        </div>
                        <div className="col-span-5 relative h-full min-h-[140px]">
                          <Image
                            src="/images/hero-cake.jpg"
                            alt="Anvika Bakers Deals"
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      </div>

                      {/* Missions Cards */}
                      <div className="space-y-2.5 pt-1">
                        <h3 className="text-base font-bold text-[#111111]">Missions</h3>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setActiveTab('calendar')}
                            className="text-left space-y-2 group"
                          >
                            <div className="aspect-square sm:aspect-[4/3] rounded-3xl bg-[#A5F3FC] flex items-center justify-center group-hover:scale-[1.02] transition-transform">
                              <div className="w-14 h-12 rounded-2xl bg-[#38BDF8] text-[#0C4A6E] flex items-center justify-center shadow-sm">
                                <Link2 className="w-6 h-6" />
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 text-[11px] font-bold text-[#111111]">
                              <Coins className="w-3.5 h-3.5 text-amber-500" />
                              <span>10 x3</span>
                            </span>
                            <p className="text-xs font-semibold text-[#111111]">
                              Save a celebration reminder
                            </p>
                          </button>

                          <Link href="/custom-cakes" className="text-left space-y-2 group">
                            <div className="aspect-square sm:aspect-[4/3] rounded-3xl bg-[#FEF9C3] flex items-center justify-center group-hover:scale-[1.02] transition-transform">
                              <div className="w-14 h-14 rounded-full bg-[#FBBF24] text-[#92400E] flex items-center justify-center shadow-sm">
                                <Star className="w-7 h-7 fill-[#92400E]" />
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 text-[11px] font-bold text-[#111111]">
                              <Coins className="w-3.5 h-3.5 text-amber-500" />
                              <span>10 x5</span>
                            </span>
                            <p className="text-xs font-semibold text-[#111111]">
                              Design a custom cake
                            </p>
                          </Link>
                        </div>
                      </div>

                      {/* Snoonu-style Quests Carousel & Available Vouchers */}
                      {(() => {
                        const totalSpent = (customer.orders || []).reduce(
                          (sum: number, o: any) => sum + Number(o.totalAmount || 0),
                          0
                        );
                        const activeQuests = [
                          {
                            id: 'q1',
                            badge: '15% off',
                            brand: 'Anvika Celebration',
                            title: 'Grab 15% off on Party Cakes!',
                            desc: 'Spend ₹1,299 on any eggless celebration cake...',
                            bg: 'bg-[#2E8B47]',
                            img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&q=80',
                            target: 1299,
                            current: Math.min(1299, totalSpent),
                            window: 'Valid this month',
                          },
                          {
                            id: 'q2',
                            badge: '₹100 off',
                            brand: 'Lucknow Special',
                            title: 'Unlock ₹100 off on 1kg+ Cakes!',
                            desc: 'Complete 2 orders in Gomti Nagar or Indira Nagar...',
                            bg: 'bg-[#C81E1E]',
                            img: 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?w=400&q=80',
                            target: 2,
                            current: Math.min(2, customer.orders?.length || 0),
                            window: '2 orders target',
                          },
                          {
                            id: 'q3',
                            badge: 'Free',
                            brand: 'Custom Studio',
                            title: 'Free Candles & Banner Add-on!',
                            desc: 'Design a bespoke tiered or photo cake...',
                            bg: 'bg-[#1D6B4E]',
                            img: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?w=400&q=80',
                            target: 1,
                            current: Math.min(1, customer.savedDesigns?.length || 0),
                            window: '1 custom design',
                          },
                        ];
                        const endedQuests = [
                          {
                            id: 'e1',
                            badge: '10% off',
                            brand: 'Welcome Bonus',
                            title: 'First Order Welcome Reward',
                            desc: 'Unlocked automatically on your first Anvika order.',
                            bg: 'bg-neutral-700',
                            img: '/images/hero-cake.jpg',
                            target: 1,
                            current: 1,
                            window: 'Completed',
                          },
                        ];
                        const list = questTab === 'active' ? activeQuests : endedQuests;
                        const safeIdx = questIndex % list.length;
                        const currentQuest = list[safeIdx];
                        const prevQuest = list[(safeIdx - 1 + list.length) % list.length];
                        const nextQuest = list[(safeIdx + 1) % list.length];
                        const questPct = Math.min(
                          100,
                          Math.round((currentQuest.current / Math.max(1, currentQuest.target)) * 100)
                        );

                        return (
                          <div className="bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-sm space-y-5">
                            <div className="flex items-center justify-between">
                              <h3 className="text-lg font-bold text-[#111111]">Quests</h3>
                              <div className="flex items-center gap-2">
                                {(['active', 'ended'] as const).map((t) => (
                                  <button
                                    key={t}
                                    type="button"
                                    onClick={() => {
                                      setQuestTab(t);
                                      setQuestIndex(0);
                                    }}
                                    className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                                      questTab === t
                                        ? 'bg-[#111111] text-white'
                                        : 'bg-neutral-100 text-[#111111] hover:bg-neutral-200'
                                    }`}
                                  >
                                    {t}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Carousel Stage with Peeking Side Cards */}
                            <div className="relative flex items-center justify-center overflow-hidden py-3">
                              {list.length > 1 && (
                                <div className="hidden sm:flex w-44 h-56 rounded-3xl p-4 text-white opacity-75 scale-90 -rotate-3 -mr-8 shrink-0 items-end ${prevQuest.bg}"
                                  style={{ backgroundColor: '#C81E1E' }}
                                >
                                  <p className="text-xs font-bold truncate">{prevQuest.title}</p>
                                </div>
                              )}

                              <div
                                className={`relative z-10 w-full max-w-[290px] ${currentQuest.bg} text-white rounded-3xl p-5 shadow-xl space-y-3 text-center transition-all`}
                              >
                                <div className="relative w-24 h-24 mx-auto">
                                  <div className="relative w-full h-full rounded-2xl overflow-hidden ring-2 ring-white/40 shadow-md">
                                    <Image
                                      src={currentQuest.img}
                                      alt={currentQuest.title}
                                      fill
                                      className="object-cover"
                                      unoptimized
                                    />
                                  </div>
                                  <span className="absolute -right-3 -bottom-1 bg-[#FDE047] text-[#111111] text-[11px] font-black px-2 py-0.5 rounded-lg shadow -rotate-6">
                                    {currentQuest.badge}
                                  </span>
                                </div>

                                <span className="inline-block bg-black/20 text-white text-[11px] font-semibold px-3 py-0.5 rounded-full">
                                  {currentQuest.brand}
                                </span>

                                <h4 className="text-base font-bold leading-snug">
                                  {currentQuest.title}
                                </h4>
                                <p className="text-xs text-white/85 leading-relaxed">
                                  {currentQuest.desc}
                                </p>

                                <div className="space-y-1.5 pt-1">
                                  <div className="h-1.5 w-full rounded-full bg-white/25 overflow-hidden">
                                    <div
                                      className="h-full bg-white rounded-full transition-all duration-300"
                                      style={{ width: `${questPct}%` }}
                                    />
                                  </div>
                                  <div className="flex items-center justify-between text-[11px] text-white/85 font-medium">
                                    <span>{currentQuest.window}</span>
                                    <span>
                                      {currentQuest.current} of {currentQuest.target}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {list.length > 1 && (
                                <div
                                  className="hidden sm:flex w-44 h-56 rounded-3xl p-4 text-white opacity-75 scale-90 rotate-3 -ml-8 shrink-0 items-end justify-end"
                                  style={{ backgroundColor: '#1D6B4E' }}
                                >
                                  <p className="text-xs font-bold truncate">{nextQuest.title}</p>
                                </div>
                              )}

                              {list.length > 1 && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setQuestIndex((i) => (i - 1 + list.length) % list.length)
                                    }
                                    aria-label="Previous quest"
                                    className="absolute left-1 sm:left-4 z-20 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center shadow-md"
                                  >
                                    <ChevronRight className="w-4 h-4 rotate-180" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setQuestIndex((i) => (i + 1) % list.length)}
                                    aria-label="Next quest"
                                    className="absolute right-1 sm:right-4 z-20 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center shadow-md"
                                  >
                                    <ChevronRight className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                            </div>

                            {/* Available Vouchers */}
                            <div className="space-y-2.5 pt-2 border-t border-neutral-100">
                              <h4 className="text-sm font-bold text-[#111111]">Available Vouchers</h4>
                              <div className="space-y-2">
                                {[
                                  { code: 'WELCOME10', label: '10% off first order' },
                                  { code: 'LUCKNOW100', label: '₹100 off above ₹899' },
                                ].map((v) => (
                                  <div
                                    key={v.code}
                                    className="flex items-center justify-between p-3 rounded-2xl bg-[#F8F8FA] border border-neutral-200/70"
                                  >
                                    <div>
                                      <p className="text-xs font-bold text-[#111111]">{v.label}</p>
                                      <p className="text-[11px] font-mono text-neutral-500">{v.code}</p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        navigator.clipboard?.writeText(v.code);
                                        showToast(`Copied ${v.code}`, 'success');
                                      }}
                                      className="px-4 py-1.5 rounded-full bg-neutral-200/80 hover:bg-neutral-300 text-xs font-bold text-[#111111]"
                                    >
                                      Copy
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  );
                })()}

                <div className="pt-4 border-t border-[#E8DFD5] flex flex-wrap gap-3">
                  <motion.button
                    whileHover={{ y: -1.5, scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleDownloadData}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E8DFD5] font-bold hover:bg-[#FAF7F2] shadow-sm"
                  >
                    <Download className="w-4 h-4" /> Download My Data (JSON)
                  </motion.button>
                  <motion.button
                    whileHover={{ y: -1.5, scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setConfirmDeleteOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B65353] text-white font-bold shadow-sm"
                  >
                    <Trash2 className="w-4 h-4" /> Request Account Deletion
                  </motion.button>
                </div>

                {customer.deletionRequestedAt && (
                  <p className="text-xs font-semibold text-[#C58C42]">
                    Account deletion requested on {new Date(customer.deletionRequestedAt).toLocaleDateString('en-IN')}. Financial &amp; order records are retained as legally required.
                  </p>
                )}
              </Tilt3DCard>
            )}
              </div>
            </Profile3DSection>
          </div>
        </div>
      </Profile3DStage>

      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        title="Request Account Deletion?"
        message="Your profile and saved preferences will be scheduled for removal. Legally required order and payment transaction records will still be retained for compliance."
        confirmLabel="Confirm Deletion Request"
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={handleRequestDeletion}
      />
    </AppShell>
  );
}
