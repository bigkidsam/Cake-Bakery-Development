'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import CakeCustomizerModal, { Product, AddonItem } from '@/components/CakeCustomizerModal';
import BakingChefAnimation from '@/components/ui/BakingChefAnimation';
import CakeLoader from '@/components/ui/CakeLoader';
import { Skeleton } from '@/components/ui/Primitives';
import { useToast } from '@/components/ui/Toast';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import {
  Search,
  Sparkles,
  MapPin,
  Clock,
  ChevronRight,
  ChevronDown,
  Star,
  Heart,
  CheckCircle2,
  Mail,
  Plus,
  ShoppingBag,
  Gift,
  Tag,
  Truck,
  Cake,
  X,
  Home,
  Package,
  Bell,
  Layers,
} from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const { cartItems, selectedZone, customer, addToCart, setIsPincodeOpen, setIsCartOpen } = useCart();
  const { showToast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [addons, setAddons] = useState<AddonItem[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMode, setSearchMode] = useState<'cakes' | 'occasions'>('cakes');
  const [showPromoBanner, setShowPromoBanner] = useState(true);
  const [openAccordion, setOpenAccordion] = useState<string | null>('order');
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [galleryTab, setGalleryTab] = useState<'browse' | 'custom'>('browse');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then((r) => r.json()),
      fetch('/api/addons').then((r) => r.json()),
      fetch('/api/reviews').then((r) => r.json()),
    ])
      .then(([pData, aData, rData]) => {
        if (pData.products) setProducts(pData.products);
        if (aData.addons) setAddons(aData.addons);
        if (rData.reviews) setReviews(rData.reviews.slice(0, 3));
      })
      .finally(() => setLoading(false));
  }, []);

  const signatureCollection = products.filter((p) => p.isFeatured).slice(0, 4);
  const bestsellers = products.filter((p) => p.isBestseller).slice(0, 6);

  const bagCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );
  const bagTotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.totalPrice, 0),
    [cartItems]
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      router.push('/shop');
      return;
    }
    router.push(
      searchMode === 'occasions'
        ? `/shop?occasion=${encodeURIComponent(q)}`
        : `/shop?search=${encodeURIComponent(q)}`
    );
  };

  const greetingLabel = useMemo(() => {
    const hour = new Date().getHours();
    const part = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const firstName = customer?.fullName?.split(' ')[0];
    return firstName ? `${part}, ${firstName}` : `${part}!`;
  }, [customer]);

  const handleQuickAdd = (cake: Product) => {
    const firstVar = cake.variants[0];
    if (!firstVar) return;
    addToCart({
      id: `${cake.id}-${firstVar.id}-${Date.now()}`,
      productId: cake.id,
      productName: cake.name,
      imageUrl: cake.imageUrl,
      variantId: firstVar.id,
      weightLabel: firstVar.weightLabel,
      basePrice: firstVar.price,
      cakeMessage: '',
      selectedAddons: [],
      totalPrice: firstVar.price,
      quantity: 1,
    });
    showToast(`${cake.name} (${firstVar.weightLabel}) added to your bag`, 'success');
    setIsCartOpen(true);
  };

  const handleWishlist = async (productId: string) => {
    const res = await fetch('/api/customer/wishlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId }),
    });
    const data = await res.json();
    if (!res.ok) showToast(data.error || 'Please sign in to save favorites', 'info');
    else showToast(data.wishlisted ? 'Saved to wishlist' : 'Removed from wishlist', 'success');
  };

  const occasions = [
    { name: 'Birthday', badge: 'Hot', img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&q=80' },
    { name: 'Anniversary', badge: 'Top', img: 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?w=400&q=80' },
    { name: 'Wedding', badge: 'Custom', img: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?w=400&q=80' },
    { name: 'Baby Shower', img: 'https://images.unsplash.com/photo-1519869325930-281384150729?w=400&q=80' },
    { name: 'Congratulations', img: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?w=400&q=80' },
    { name: 'Festive', badge: 'New', img: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400&q=80' },
  ];

  return (
    <AppShell>
      {/* 1. KLARNA-STYLE PASTEL GRADIENT HEADER CANVAS */}
      <section className="bg-gradient-to-br from-[#FAD7E5] via-[#EFE3FA] to-[#E3ECFA] pt-5 pb-12 sm:pt-8 sm:pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              {/* Klarna-style Greeting + Notification Bell */}
              <div className="flex items-center justify-between">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
                  {greetingLabel}
                </h1>
                <Link
                  href="/account"
                  aria-label="Account notifications"
                  className="relative w-10 h-10 rounded-full bg-white/80 hover:bg-white border border-white flex items-center justify-center text-[#111111] shadow-sm transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  <span className="absolute -top-0.5 -right-0.5 bg-[#111111] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    1
                  </span>
                </Link>
              </div>

              {/* Mode Pills: Cakes | Occasions */}
              <div className="flex items-center gap-2">
                {[
                  { id: 'cakes', label: 'Cakes' },
                  { id: 'occasions', label: 'Occasions' },
                ].map((tab) => {
                  const active = searchMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSearchMode(tab.id as 'cakes' | 'occasions')}
                      className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                        active
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-white/80 text-[#111111] border-neutral-300/80 hover:bg-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Clean Pill Search Bar */}
              <form onSubmit={handleSearch} className="relative">
                <Search className="w-5 h-5 text-[#111111] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    searchMode === 'occasions'
                      ? 'Search Birthday, Anniversary, Wedding...'
                      : 'Search cakes, flavors, or themes'
                  }
                  className="w-full h-12 pl-12 pr-14 rounded-full bg-white text-sm text-[#111111] placeholder:text-neutral-500 shadow-[0_2px_14px_rgba(0,0,0,0.06)] border border-white focus:outline-none focus:ring-2 focus:ring-[#111111]/15"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#111111]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : (
                  <Link
                    href="/custom-cakes"
                    aria-label="Open Custom Cake Studio"
                    title="Custom Cake Studio"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-[#111111] p-1"
                  >
                    <Sparkles className="w-4 h-4" />
                  </Link>
                )}
              </form>

              {/* 5 Quick Action Icon Tiles */}
              <div className="grid grid-cols-5 gap-2 sm:gap-4 pt-1">
                {[
                  { label: 'Shop', href: '/shop', icon: ShoppingBag, bg: 'bg-[#FAD1E0]', color: 'text-[#8C1D4B]' },
                  { label: 'Studio', href: '/custom-cakes', icon: Sparkles, bg: 'bg-[#D6F0DF]', color: 'text-[#1E6B3A]' },
                  { label: 'Delivery', onClick: () => setIsPincodeOpen(true), icon: Truck, bg: 'bg-[#FCE8C8]', color: 'text-[#8F5A12]' },
                  { label: 'Offers', href: '/shop?category=bestseller', icon: Tag, bg: 'bg-[#D6ECFA]', color: 'text-[#155E8A]' },
                  { label: 'Saved', href: '/account', icon: Heart, bg: 'bg-[#E9DDFB]', color: 'text-[#5A2D9C]' },
                ].map((item) => {
                  const Icon = item.icon;
                  const inner = (
                    <div className="flex flex-col items-center gap-1.5 group">
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/85 backdrop-blur-sm border border-white shadow-sm flex items-center justify-center group-hover:scale-105 transition-transform">
                        <div className={`w-9 h-9 rounded-xl ${item.bg} ${item.color} flex items-center justify-center`}>
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>
                      <span className="text-[11px] sm:text-xs font-semibold text-[#1E1E1E]">
                        {item.label}
                      </span>
                    </div>
                  );
                  return item.href ? (
                    <Link key={item.label} href={item.href}>
                      {inner}
                    </Link>
                  ) : (
                    <button key={item.label} type="button" onClick={item.onClick} className="text-center">
                      {inner}
                    </button>
                  );
                })}
              </div>

              {/* Dismissible Frosted Info Banner */}
              {showPromoBanner && (
                <div className="relative bg-white/75 backdrop-blur-md border border-white rounded-2xl p-4 pr-10 shadow-sm flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#E8F3EC] text-[#2F6E49] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-[#111111]">
                      100% Eggless • Freshly Baked in Lucknow
                    </p>
                    <p className="text-[11px] sm:text-xs text-neutral-600">
                      Same-day 3-hour delivery slots across Gomti Nagar, Indira Nagar &amp; Chinhat. Use <span className="font-bold text-[#111111]">WELCOME10</span> for 10% off.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setTourStep(0);
                        setTourOpen(true);
                      }}
                      className="mt-2 inline-flex items-center gap-1.5 bg-[#111111] hover:bg-black text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-full transition-colors"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>How it works</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPromoBanner(false)}
                    aria-label="Dismiss banner"
                    className="absolute right-3 top-3 text-neutral-500 hover:text-[#111111] p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Laptop-only Hero Cake Card for Wide Balance */}
            <div className="hidden lg:block lg:col-span-5">
              <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border-4 border-white/80 shadow-xl">
                <Image
                  src="/images/hero-cake.jpg"
                  alt="Anvika Bakers Signature Eggless Cake"
                  fill
                  className="object-cover"
                  priority
                  unoptimized
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-5 text-white">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/80">
                    Lucknow&apos;s Pure Veg Patisserie
                  </p>
                  <p className="text-lg font-bold font-serif">Every Celebration Deserves Something Sweet</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ROUNDED LIGHT SURFACE BODY */}
      <section className="bg-[#F6F6F8] rounded-t-[28px] -mt-6 relative z-10 pt-6 pb-24 md:pb-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* 2-Column Quick Status Cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setIsPincodeOpen(true)}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-neutral-200/80 shadow-sm text-left hover:border-neutral-300 transition-colors flex items-center gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-[#E8F3EC] text-[#2F6E49] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-neutral-500">Delivery Zone</p>
                <p className="text-xs sm:text-sm font-bold text-[#111111] truncate">
                  {selectedZone || 'Verify Lucknow PIN'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-neutral-200/80 shadow-sm text-left hover:border-neutral-300 transition-colors flex items-center gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-[#E6F0FA] text-[#1D5B9B] flex items-center justify-center shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-lg sm:text-xl font-bold text-[#111111] leading-tight">
                  {formatPrice(bagTotal)}
                </p>
                <p className="text-[11px] text-neutral-500">
                  {bagCount === 0 ? 'Your cake bag is empty' : `${bagCount} item${bagCount > 1 ? 's' : ''} in bag`}
                </p>
              </div>
            </button>
          </div>

          {/* 4-Column Quick Hub Card + Track Order Row */}
          <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm overflow-hidden">
            <div className="grid grid-cols-4 divide-x divide-neutral-100 py-4">
              {[
                { label: 'All Cakes', href: '/shop', icon: Cake, bg: 'bg-[#EDE9FE] text-[#6D28D9]' },
                { label: 'Birthday', href: '/shop?occasion=Birthday', icon: Gift, bg: 'bg-[#FEF3C7] text-[#B45309]' },
                { label: 'Slots', href: '/delivery-info', icon: Clock, bg: 'bg-[#DCFCE7] text-[#15803D]' },
                { label: 'Custom', href: '/custom-cakes', icon: Sparkles, bg: 'bg-[#FFE4E6] text-[#BE123C]' },
              ].map((hub) => {
                const Icon = hub.icon;
                return (
                  <Link
                    key={hub.label}
                    href={hub.href}
                    className="flex flex-col items-center gap-1.5 px-2 hover:bg-neutral-50/80 transition-colors"
                  >
                    <div className={`w-9 h-9 rounded-xl ${hub.bg} flex items-center justify-center`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] sm:text-xs font-semibold text-[#111111] text-center">
                      {hub.label}
                    </span>
                  </Link>
                );
              })}
            </div>

            <Link
              href="/track"
              className="border-t border-neutral-100 px-4 py-3.5 flex items-center gap-3 hover:bg-neutral-50 transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-neutral-100 flex items-center justify-center text-[#111111]">
                <Plus className="w-4 h-4" />
              </div>
              <span className="text-xs sm:text-sm font-semibold text-[#111111]">
                Track your live cake order
              </span>
              <ChevronRight className="w-4 h-4 text-neutral-400 ml-auto" />
            </Link>
          </div>

          {/* Shop by Occasion Circular/Rounded Row */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-bold text-[#111111]">Shop by Occasion</h2>
              <Link href="/shop" className="text-xs font-semibold text-neutral-600 hover:text-[#111111] flex items-center gap-1">
                <span>View all</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {occasions.map((occ) => (
                <Link
                  key={occ.name}
                  href={`/shop?occasion=${encodeURIComponent(occ.name)}`}
                  className="relative bg-white rounded-2xl p-2.5 border border-neutral-200/80 hover:border-neutral-400 transition-all text-center space-y-2 group"
                >
                  <div className="relative aspect-square rounded-full overflow-hidden bg-neutral-100 mx-auto">
                    <Image
                      src={occ.img}
                      alt={occ.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      unoptimized
                    />
                  </div>
                  {occ.badge && (
                    <span className="absolute top-2 right-2 bg-[#F9B4CE] text-[#111111] text-[10px] font-bold px-1.5 py-0.5 rounded-md shadow-sm">
                      {occ.badge}
                    </span>
                  )}
                  <p className="text-[11px] sm:text-xs font-semibold text-[#111111] truncate">{occ.name}</p>
                </Link>
              ))}
            </div>
          </div>

          {/* Luxury Burgundy Feature Banner (Klarna-style Editorial Card) */}
          <div className="relative rounded-3xl overflow-hidden text-white shadow-lg bg-gradient-to-br from-[#4D081D] via-[#75102E] to-[#3B0616] grid grid-cols-12 items-center">
            {/* Warm Ambient Glow */}
            <div className="pointer-events-none absolute -right-12 -top-12 w-64 h-64 rounded-full bg-amber-400/20 blur-3xl" />

            <div className="col-span-7 sm:col-span-7 p-6 sm:p-10 space-y-3 relative z-10">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest bg-white/15 backdrop-blur-sm px-3 py-1 rounded-full">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>Custom Cake Studio</span>
              </span>
              <h2 className="text-xl sm:text-3xl font-bold tracking-tight leading-[1.12]">
                Design Your Dream Cake.
              </h2>
              <p className="text-xs sm:text-sm text-white/85 max-w-md leading-relaxed">
                Pick tiers, flavors, edible photo prints &amp; theme colors in 9 easy steps—baked fresh in Gomti Nagar.
              </p>
              <div className="pt-1.5">
                <Link
                  href="/custom-cakes"
                  className="inline-flex items-center gap-2 bg-white text-[#111111] hover:bg-neutral-100 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-sm transition-transform active:scale-95"
                >
                  <span>Explore Studio</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="col-span-5 sm:col-span-5 relative h-full min-h-[210px] sm:min-h-[260px] p-4 sm:p-6 flex items-center justify-center">
              {/* Layered 3-Cake Collage */}
              <div className="relative w-full max-w-[230px] h-44 sm:h-56">
                {/* Back Left Cake */}
                <div className="absolute -left-3 top-2 w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shadow-xl ring-2 ring-white/30 -rotate-12 hidden sm:block">
                  <Image
                    src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&q=80"
                    alt="Belgian Chocolate Cake"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>

                {/* Main Center Cake */}
                <div className="relative z-10 w-full h-full rounded-2xl overflow-hidden shadow-2xl ring-2 ring-white/40 rotate-2 hover:rotate-0 transition-transform duration-500">
                  <Image
                    src="https://images.unsplash.com/photo-1535254973040-607b474cb50d?w=700&q=85"
                    alt="Custom Tiered Celebration Cake"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>

                {/* Front Bottom-Right Cake */}
                <div className="absolute -right-2 -bottom-2 z-20 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shadow-xl ring-2 ring-white/80 rotate-6">
                  <Image
                    src="https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?w=400&q=80"
                    alt="Red Velvet Cake"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>

                {/* Live Animated Baking Chef */}
                <div className="absolute -left-6 -bottom-4 z-30 bg-[#3B0616]/85 backdrop-blur-md rounded-2xl p-1.5 border border-white/25 shadow-2xl">
                  <BakingChefAnimation size="sm" />
                </div>
              </div>
            </div>
          </div>

          {/* Signature Collection */}
          {signatureCollection.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-bold text-[#111111]">Signature Collection</h2>
                <Link href="/shop" className="text-xs font-semibold text-neutral-600 hover:text-[#111111] flex items-center gap-1">
                  <span>Explore</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {signatureCollection.map((cake) => {
                  const startPrice = Math.min(...cake.variants.map((v) => v.price));
                  return (
                    <div
                      key={cake.id}
                      className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden flex flex-col group hover:shadow-md transition-all"
                    >
                      <Link href={`/product/${cake.slug}`} className="relative aspect-square bg-neutral-100 overflow-hidden block">
                        <Image
                          src={cake.imageUrl}
                          alt={cake.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          unoptimized
                        />
                      </Link>
                      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2.5">
                        <div>
                          <Link href={`/product/${cake.slug}`}>
                            <h3 className="text-xs sm:text-sm font-bold text-[#111111] hover:underline line-clamp-1">
                              {cake.name}
                            </h3>
                          </Link>
                          <p className="text-xs font-semibold text-neutral-600 mt-0.5">
                            From {formatPrice(startPrice)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(cake)}
                          className="w-full py-2 rounded-xl bg-[#111111] hover:bg-black text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Quick Add</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bestselling Cakes */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-bold text-[#111111]">Bestselling Cakes</h2>
              <Link href="/shop" className="text-xs font-semibold text-neutral-600 hover:text-[#111111] flex items-center gap-1">
                <span>Shop All</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm">
                <CakeLoader label="Freshly baking our bestsellers..." />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {(bestsellers.length > 0 ? bestsellers : products.slice(0, 6)).map((cake) => {
                  const lowestPrice = Math.min(...cake.variants.map((v) => v.price));
                  return (
                    <div
                      key={cake.id}
                      className="bg-white rounded-2xl overflow-hidden border border-neutral-200/80 hover:border-neutral-300 shadow-sm hover:shadow-md transition-all flex flex-col group"
                    >
                      <div className="relative aspect-[4/3] bg-neutral-100 overflow-hidden">
                        <Link href={`/product/${cake.slug}`}>
                          <Image
                            src={cake.imageUrl}
                            alt={cake.name}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                            unoptimized
                          />
                        </Link>
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="bg-white/95 px-2.5 py-1 rounded-full flex items-center gap-1.5 text-[10px] font-semibold text-[#2F6E49] border border-neutral-200">
                            <span className="veg-indicator bg-white">
                              <span className="veg-indicator-dot" />
                            </span>
                            Eggless
                          </span>
                          {cake.isBestseller && (
                            <span className="bg-[#111111] text-white px-2.5 py-1 rounded-full text-[10px] font-semibold">
                              Bestseller
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleWishlist(cake.id)}
                          className="absolute top-3 right-3 bg-white/95 hover:bg-white p-2 rounded-full text-[#111111] border border-neutral-200"
                          aria-label="Save to Wishlist"
                        >
                          <Heart className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-neutral-500">
                            <span className="uppercase tracking-wider font-semibold">{cake.category}</span>
                            <span className="inline-flex items-center gap-1 text-[#C58C42] font-semibold">
                              <Star className="w-3 h-3 fill-[#C58C42]" /> 4.9
                            </span>
                          </div>
                          <Link href={`/product/${cake.slug}`}>
                            <h3 className="text-base font-bold text-[#111111] hover:underline">
                              {cake.name}
                            </h3>
                          </Link>
                          <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                            {cake.description}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                          <div>
                            <p className="text-[10px] text-neutral-500">Starting from</p>
                            <p className="text-base font-bold text-[#111111]">{formatPrice(lowestPrice)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleQuickAdd(cake)}
                              className="px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-semibold text-[#111111]"
                            >
                              Quick Add
                            </button>
                            <button
                              type="button"
                              onClick={() => setCustomizingProduct(cake)}
                              className="px-3.5 py-2 rounded-xl bg-[#111111] hover:bg-black text-white text-xs font-semibold"
                            >
                              Customize
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pinterest-style Masonry Cake Gallery */}
          {products.length > 0 && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-center gap-8 border-b border-neutral-200/80">
                {[
                  { id: 'browse', label: 'Browse Gallery' },
                  { id: 'custom', label: 'Photo & Custom' },
                ].map((tab) => {
                  const active = galleryTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setGalleryTab(tab.id as 'browse' | 'custom')}
                      className={`pb-2.5 text-sm font-bold border-b-2 transition-colors ${
                        active
                          ? 'border-[#111111] text-[#111111]'
                          : 'border-transparent text-neutral-500 hover:text-[#111111]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="columns-2 sm:columns-3 lg:columns-4 gap-3 sm:gap-4">
                {(galleryTab === 'custom'
                  ? products.filter((p) => p.isPhotoCake || p.isFeatured)
                  : products
                )
                  .slice(0, 8)
                  .map((cake, idx) => {
                    let photoCount = 1;
                    if (cake.galleryJson) {
                      try {
                        const parsed = JSON.parse(cake.galleryJson);
                        if (Array.isArray(parsed)) photoCount += parsed.length;
                      } catch {}
                    }
                    const aspectClass =
                      idx % 4 === 0
                        ? 'aspect-[3/4]'
                        : idx % 4 === 1
                        ? 'aspect-square'
                        : idx % 4 === 2
                        ? 'aspect-[4/5]'
                        : 'aspect-[4/3]';
                    const startPrice = Math.min(...cake.variants.map((v) => v.price));

                    return (
                      <div key={cake.id} className="break-inside-avoid mb-4 space-y-1.5 group">
                        <Link
                          href={`/product/${cake.slug}`}
                          className={`relative block w-full ${aspectClass} rounded-2xl overflow-hidden bg-neutral-200 shadow-sm`}
                        >
                          <Image
                            src={cake.imageUrl}
                            alt={cake.name}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                            unoptimized
                          />
                          {photoCount > 1 && (
                            <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 bg-white/90 backdrop-blur-sm text-[#111111] text-[11px] font-bold px-2 py-1 rounded-full shadow-sm">
                              <Layers className="w-3 h-3" />
                              <span>{photoCount}</span>
                            </span>
                          )}
                        </Link>

                        <div className="flex items-center justify-between px-1 gap-2">
                          <Link
                            href={`/product/${cake.slug}`}
                            className="text-xs font-semibold text-[#111111] truncate hover:underline"
                          >
                            {cake.name}
                          </Link>
                          <span className="text-[11px] font-bold text-neutral-600 shrink-0">
                            {formatPrice(startPrice)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* How It Works Accordion (Klarna-style) & Customer Reviews */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 items-start">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-base sm:text-lg font-bold text-[#111111]">How it works</h2>
                <span className="text-[11px] font-medium text-neutral-500">Tap to expand</span>
              </div>

              {[
                {
                  id: 'order',
                  title: 'Order Fresh Eggless Cakes',
                  icon: Cake,
                  tags: ['100% Pure Veg', '3 hr prep'],
                  img: '/images/hero-cake.jpg',
                  steps: [
                    { label: 'Choose cake & weight', sub: '500g, 1 kg, 1.5 kg, or 2 kg' },
                    { label: 'Pick flavor & message', sub: 'Custom cream piping or photo print' },
                    { label: 'Select 3-hour slot', sub: '10–1, 2–5, or 6–9 PM delivery' },
                  ],
                  actionLabel: 'Browse full menu',
                  href: '/shop',
                },
                {
                  id: 'delivery',
                  title: 'Same-Day Lucknow Delivery',
                  icon: Truck,
                  tags: ['Gomti Nagar', 'Indira Nagar', 'Chinhat'],
                  img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&q=80',
                  steps: [
                    { label: 'Verify your PIN code', sub: '226010, 226016, 226028' },
                    { label: 'Baked fresh per slot', sub: 'Dedicated egg-free kitchen' },
                    { label: 'Track live dispatch', sub: 'Real-time order status updates' },
                  ],
                  actionLabel: 'Verify delivery PIN',
                  onClick: () => setIsPincodeOpen(true),
                },
                {
                  id: 'custom',
                  title: 'Custom Theme & Photo Cakes',
                  icon: Sparkles,
                  tags: ['9-Step Studio', 'Edible Print'],
                  img: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?w=400&q=80',
                  steps: [
                    { label: 'Pick occasion & tiers', sub: 'Birthday, Wedding, or Bento' },
                    { label: 'Upload photo or theme', sub: 'Food-grade edible ink' },
                  ],
                  actionLabel: 'Launch Custom Studio',
                  href: '/custom-cakes',
                },
                {
                  id: 'pay',
                  title: 'Easy Payment & Order Tracking',
                  icon: Tag,
                  tags: ['UPI / QR', 'Cards', 'COD'],
                  img: 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?w=400&q=80',
                  steps: [
                    { label: 'Pay via UPI, Card, or Cash', sub: 'Fast Paytm & QR checkout' },
                    { label: 'Track anytime', sub: 'Live status with order number' },
                  ],
                  actionLabel: 'Track an order',
                  href: '/track',
                },
              ].map((item) => {
                const Icon = item.icon;
                const isOpen = openAccordion === item.id;
                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm overflow-hidden transition-all"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? null : item.id)}
                      className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-neutral-50/70 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-neutral-100 text-[#111111] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-bold text-[#111111] truncate">
                          {item.title}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-neutral-500 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="border-t border-neutral-100">
                        <div className="p-4 flex items-start justify-between gap-4">
                          <div className="space-y-3 flex-1 min-w-0">
                            <div className="flex flex-wrap gap-1.5">
                              {item.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-700 text-[11px] font-semibold"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>

                            {/* Step-by-step vertical timeline */}
                            <div className="space-y-0">
                              {item.steps.map((st, idx) => (
                                <div key={st.label} className="flex items-start gap-3">
                                  <div className="flex flex-col items-center pt-1">
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#111111] shrink-0" />
                                    {idx < item.steps.length - 1 && (
                                      <span className="w-px h-7 bg-neutral-300 my-0.5" />
                                    )}
                                  </div>
                                  <div className="pb-2">
                                    <p className="text-xs sm:text-sm font-bold text-[#111111] leading-tight">
                                      {st.label}
                                    </p>
                                    <p className="text-[11px] text-neutral-500 mt-0.5">{st.sub}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="relative w-24 h-28 sm:w-28 sm:h-32 rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200/70 shrink-0">
                            <Image
                              src={item.img}
                              alt={item.title}
                              fill
                              className="object-cover"
                              unoptimized
                            />
                          </div>
                        </div>

                        {item.href ? (
                          <Link
                            href={item.href}
                            className="border-t border-neutral-100 px-4 py-3 flex items-center justify-between text-xs font-bold text-[#111111] hover:bg-neutral-50 transition-colors"
                          >
                            <span>{item.actionLabel}</span>
                            <ChevronRight className="w-4 h-4 text-neutral-400" />
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={item.onClick}
                            className="w-full border-t border-neutral-100 px-4 py-3 flex items-center justify-between text-xs font-bold text-[#111111] hover:bg-neutral-50 transition-colors"
                          >
                            <span>{item.actionLabel}</span>
                            <ChevronRight className="w-4 h-4 text-neutral-400" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-neutral-200/80 space-y-4">
              <h2 className="text-lg font-bold text-[#111111]">Customer Reviews</h2>
              {reviews.length === 0 ? (
                <p className="text-xs text-neutral-500">Verified reviews appear here after completed deliveries.</p>
              ) : (
                <div className="space-y-3">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200/60 space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-0.5 text-[#C58C42]">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="w-3 h-3 fill-[#C58C42]" />
                          ))}
                        </div>
                        {rev.isVerified && (
                          <span className="text-[10px] font-semibold text-[#2F6E49]">Verified Order</span>
                        )}
                      </div>
                      <p className="text-xs text-[#111111] italic">&ldquo;{rev.comment}&rdquo;</p>
                      <p className="text-[11px] font-semibold text-neutral-500">— {rev.authorName}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Newsletter Card */}
          <div className="bg-white rounded-2xl border border-neutral-200/80 p-6 sm:p-8 text-center space-y-3">
            <Mail className="w-6 h-6 text-[#111111] mx-auto" />
            <h3 className="text-lg font-bold text-[#111111]">Join the Celebration List</h3>
            <p className="text-xs text-neutral-500 max-w-md mx-auto">
              Receive seasonal menu previews and exclusive Lucknow celebration offers.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newsletterEmail.trim()) {
                  setNewsletterMsg('Subscribed! Use WELCOME10 for 10% off your first order.');
                  setNewsletterEmail('');
                }
              }}
              className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto pt-1"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 px-4 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 text-xs focus:outline-none focus:ring-2 focus:ring-[#111111]"
              />
              <button
                type="submit"
                className="bg-[#111111] hover:bg-black text-white px-5 py-2.5 rounded-xl text-xs font-semibold"
              >
                Subscribe
              </button>
            </form>
            {newsletterMsg && <p className="text-xs font-semibold text-[#2F6E49]">{newsletterMsg}</p>}
          </div>
        </div>
      </section>

      {/* 3. MOBILE BOTTOM TAB BAR (Klarna-style, hidden on laptop/tablet) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-neutral-200 px-4 py-2 flex items-center justify-around">
        <Link href="/" className="flex flex-col items-center gap-0.5 text-[#111111]">
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-bold">Home</span>
        </Link>
        <Link href="/shop" className="flex flex-col items-center gap-0.5 text-neutral-500 hover:text-[#111111]">
          <Cake className="w-5 h-5" />
          <span className="text-[10px] font-medium">Shop</span>
        </Link>
        <Link href="/track" className="flex flex-col items-center gap-0.5 text-neutral-500 hover:text-[#111111]">
          <Package className="w-5 h-5" />
          <span className="text-[10px] font-medium">Track</span>
        </Link>
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center gap-0.5 text-neutral-500 hover:text-[#111111]"
        >
          <ShoppingBag className="w-5 h-5" />
          {bagCount > 0 && (
            <span className="absolute -top-1 right-0 bg-[#111111] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {bagCount}
            </span>
          )}
          <span className="text-[10px] font-medium">Bag</span>
        </button>
      </nav>

      {/* Klarna-style 3-Step Popover Modal */}
      {tourOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setTourOpen(false)}
        >
          <div
            className="w-full max-w-[360px] bg-white rounded-3xl overflow-hidden shadow-2xl border border-neutral-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Pastel Pink Visual Top */}
            <div className="relative bg-[#FAD1E0] pt-8 pb-0 px-6 flex justify-center">
              <button
                type="button"
                onClick={() => setTourOpen(false)}
                aria-label="Close guide"
                className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white hover:bg-neutral-100 text-[#111111] flex items-center justify-center shadow-sm"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Mini App Card Preview */}
              <div className="w-full max-w-[250px] bg-white rounded-t-2xl p-4 shadow-md space-y-3">
                <div className="h-7 rounded-full bg-neutral-100 px-3 flex items-center gap-2">
                  <Search className="w-3.5 h-3.5 text-[#111111]" />
                  <div className="h-2 w-24 rounded-full bg-neutral-300" />
                </div>
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#FAD1E0]/70 flex items-center justify-center text-[#8C1D4B]">
                        {tourStep === 0 && <Cake className="w-4 h-4" />}
                        {tourStep === 1 && <Sparkles className="w-4 h-4" />}
                        {tourStep === 2 && <Truck className="w-4 h-4" />}
                      </div>
                      <div className="space-y-1">
                        <div className="h-2 w-20 rounded-full bg-neutral-300" />
                        <div className="h-1.5 w-14 rounded-full bg-neutral-200" />
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#111111]">₹</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-600">
                        <Gift className="w-4 h-4" />
                      </div>
                      <div className="space-y-1">
                        <div className="h-2 w-16 rounded-full bg-neutral-300" />
                        <div className="h-1.5 w-12 rounded-full bg-neutral-200" />
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#111111]">₹</span>
                  </div>
                </div>
              </div>
            </div>

            {/* White Content & Dots + Next Button */}
            <div className="p-6 space-y-5">
              {(() => {
                const slides = [
                  {
                    title: 'Pick any eggless cake',
                    desc: 'Search or browse handcrafted 100% pure veg cakes by flavor, occasion, and weight from 500g to 2kg.',
                  },
                  {
                    title: 'Customize in seconds',
                    desc: 'Add your cake message, upload an edible photo print, or design a custom tiered cake in our 9-step studio.',
                  },
                  {
                    title: 'Delivered in 3-hour slots',
                    desc: 'Baked fresh per order for your chosen 10–1, 2–5, or 6–9 PM delivery window across Lucknow.',
                  },
                ];
                const current = slides[tourStep];
                return (
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-[#111111]">{current.title}</h3>
                    <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                      {current.desc}
                    </p>
                  </div>
                );
              })()}

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5">
                  {[0, 1, 2].map((dot) => (
                    <button
                      key={dot}
                      type="button"
                      onClick={() => setTourStep(dot)}
                      aria-label={`Step ${dot + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        tourStep === dot ? 'w-4 bg-[#111111]' : 'w-2 bg-neutral-300'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (tourStep < 2) setTourStep((prev) => prev + 1);
                    else setTourOpen(false);
                  }}
                  className="bg-[#111111] hover:bg-black text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
                >
                  {tourStep < 2 ? 'Next' : 'Got it'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <CakeCustomizerModal
        product={customizingProduct}
        addonsList={addons}
        isOpen={Boolean(customizingProduct)}
        onClose={() => setCustomizingProduct(null)}
        onAddToCart={(item) => {
          addToCart(item);
          showToast(`${item.productName} added to your bag`, 'success');
          setIsCartOpen(true);
        }}
      />
    </AppShell>
  );
}
