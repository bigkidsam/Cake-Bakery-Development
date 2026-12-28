'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import AppShell from '@/components/AppShell';
import CakeCustomizerModal, { Product, AddonItem } from '@/components/CakeCustomizerModal';
import BakingChefAnimation from '@/components/ui/BakingChefAnimation';
import CakeLoader from '@/components/ui/CakeLoader';
import LivePatisserieCharacter from '@/components/ui/LivePatisserieCharacter';
import {
  ShopBagIcon,
  StudioStoreIcon,
  DeliveryTruckIcon,
  DealsTagIcon,
  SavedRibbonIcon,
  GiftBoxIcon,
  CakeBadgeIcon,
  SlotCheckIcon,
} from '@/components/ui/KlarnaIcons';
import { Skeleton } from '@/components/ui/Primitives';
import { useToast } from '@/components/ui/Toast';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import { STORE_CATEGORIES } from '@/lib/categories';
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
  BadgeCheck,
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
  const [quoteIdx, setQuoteIdx] = useState(0);

  const kitchenDialogues = [
    'Every celebration deserves butter, time & zero shortcuts — baked 100% eggless, never frozen.',
    'From Belgian couverture ganache to fresh cream — whisked to order every 3 hours.',
    'Handcrafted in small batches at Gomti Nagar, delivered chilled & celebration-ready.',
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % kitchenDialogues.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);
  const [showPromoBanner, setShowPromoBanner] = useState(true);
  const [openAccordion, setOpenAccordion] = useState<string | null>('order');
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [galleryTab, setGalleryTab] = useState<'browse' | 'custom'>('browse');
  const [tableTab, setTableTab] = useState<'trending' | 'top' | 'photo'>('trending');
  const [notifyDialogOpen, setNotifyDialogOpen] = useState(false);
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
    { name: 'Birthday', subtitle: 'Party Showstoppers', badge: 'Hot', img: 'https://images.unsplash.com/photo-1558301211-0d8c8ddee6ec?w=500&q=80' },
    { name: 'Anniversary', subtitle: 'Romantic Tiers', badge: 'Top', img: 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?w=500&q=80' },
    { name: 'Wedding', subtitle: 'Bespoke Multi-Tier', badge: 'Custom', img: 'https://images.unsplash.com/photo-1519340333755-56e9c1d04579?w=500&q=80' },
    { name: 'Baby Shower', subtitle: 'Pastel Delights', img: 'https://images.unsplash.com/photo-1519869325930-281384150729?w=500&q=80' },
    { name: 'Congratulations', subtitle: 'Sweet Milestones', img: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?w=500&q=80' },
    { name: 'Festive', subtitle: 'Celebration Boxes', badge: 'New', img: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=500&q=80' },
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
                <button
                  type="button"
                  onClick={() => setNotifyDialogOpen(true)}
                  aria-label="Notification preferences"
                  className="relative w-10 h-10 rounded-full bg-white/80 hover:bg-white border border-white flex items-center justify-center text-[#111111] shadow-sm transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  <span className="absolute -top-0.5 -right-0.5 bg-[#111111] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    1
                  </span>
                </button>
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

              {/* 5 Quick Action Icon Tiles (Spotlighted during Coach Marks) */}
              <div
                className={`grid grid-cols-5 gap-2 sm:gap-4 pt-1 transition-all ${
                  tourOpen
                    ? 'relative z-50 bg-white rounded-3xl p-3 shadow-2xl ring-4 ring-white/40'
                    : ''
                }`}
              >
                {[
                  { label: 'Shop', href: '/shop', Icon: ShopBagIcon },
                  { label: 'Studio', href: '/custom-cakes', Icon: StudioStoreIcon },
                  { label: 'Delivery', onClick: () => setIsPincodeOpen(true), Icon: DeliveryTruckIcon },
                  { label: 'Offers', href: '/shop?category=bestseller', Icon: DealsTagIcon },
                  { label: 'Saved', href: '/account', Icon: SavedRibbonIcon },
                ].map((item) => {
                  const IconComp = item.Icon;
                  const inner = (
                    <div className="flex flex-col items-center gap-1.5 group">
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/95 backdrop-blur-sm border border-white shadow-[0_10px_22px_rgba(17,17,17,0.08),inset_0_2px_0_rgba(255,255,255,0.9)] flex items-center justify-center group-hover:-translate-y-1 group-hover:shadow-lg active:translate-y-0 transition-all">
                        <IconComp className="w-10 h-10 drop-shadow-sm" />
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
                <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-[#111111]/80 backdrop-blur-md border border-white/15 px-4 py-3.5 text-white shadow-lg">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#F9B4CE]">
                    Lucknow&apos;s Pure Veg Patisserie
                  </p>
                  <p className="text-base sm:text-lg font-bold font-serif leading-snug mt-0.5">
                    Every Celebration Deserves Something Sweet
                  </p>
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
                { label: 'All Cakes', href: '/shop', Icon: CakeBadgeIcon },
                { label: 'Birthday', href: '/shop?occasion=Birthday', Icon: GiftBoxIcon },
                { label: 'Slots', href: '/delivery-info', Icon: SlotCheckIcon },
                { label: 'Custom', href: '/custom-cakes', Icon: StudioStoreIcon },
              ].map((hub) => {
                const IconComp = hub.Icon;
                return (
                  <Link
                    key={hub.label}
                    href={hub.href}
                    className="flex flex-col items-center gap-1.5 px-2 hover:bg-neutral-50/80 transition-colors group"
                  >
                    <IconComp className="w-8 h-8 group-hover:scale-105 transition-transform" />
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

          {/* Zomato-style Horizontal Category Strip */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-bold text-[#111111]">Explore by Category</h2>
              <Link href="/shop" className="text-xs font-semibold text-neutral-600 hover:text-[#111111] flex items-center gap-1">
                <span>View all</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="flex items-start gap-4 sm:gap-5 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {STORE_CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/shop?category=${encodeURIComponent(cat.id)}`}
                  className="flex flex-col items-center gap-2 shrink-0 w-[76px] sm:w-[88px] group"
                >
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-white border border-neutral-200/80 shadow-sm group-hover:border-[#111111] group-hover:shadow-md transition-all">
                    <Image
                      src={cat.img}
                      alt={cat.label}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      unoptimized
                    />
                  </div>
                  <span className="text-[11px] sm:text-xs font-semibold text-[#111111] text-center leading-tight line-clamp-2">
                    {cat.shortLabel}
                  </span>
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

          {/* Shop by Occasion Full-Bleed Editorial Tiles */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-bold text-[#111111]">Shop by Occasion</h2>
              <Link href="/shop" className="text-xs font-semibold text-neutral-600 hover:text-[#111111] flex items-center gap-1">
                <span>View all</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {occasions.map((occ) => (
                <Link
                  key={occ.name}
                  href={`/shop?occasion=${encodeURIComponent(occ.name)}`}
                  className="relative h-44 sm:h-48 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all group"
                >
                  <Image
                    src={occ.img}
                    alt={occ.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/5" />
                  {occ.badge && (
                    <span className="absolute top-2.5 left-2.5 bg-[#F9B4CE] text-[#111111] text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                      {occ.badge}
                    </span>
                  )}
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <p className="text-sm font-bold leading-tight">{occ.name}</p>
                    <p className="text-[11px] text-white/80 truncate mt-0.5">{occ.subtitle}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Live Animated Editorial Dialogue Barrier */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="relative overflow-hidden rounded-3xl p-[1.5px] bg-gradient-to-r from-[#6EE7B7] via-[#E6C994] to-[#34D399] shadow-lg"
          >
            <div className="relative overflow-hidden rounded-[22.5px] bg-gradient-to-br from-[#0F2922] via-[#173D32] to-[#0B1F1A] px-5 py-6 sm:px-8 sm:py-7 text-white">
              {/* Ambient glowing orbs */}
              <motion.div
                aria-hidden="true"
                animate={{ scale: [1, 1.18, 1], opacity: [0.22, 0.42, 0.22] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -left-10 -top-12 w-48 h-48 rounded-full bg-emerald-400/25 blur-3xl"
              />
              <motion.div
                aria-hidden="true"
                animate={{ scale: [1.1, 0.95, 1.1], opacity: [0.2, 0.38, 0.2] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -right-10 -bottom-12 w-56 h-56 rounded-full bg-[#E6C994]/25 blur-3xl"
              />

              {/* Subtle live shimmer sweep */}
              <motion.div
                aria-hidden="true"
                animate={{ x: ['-120%', '240%'] }}
                transition={{ duration: 4.5, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[-20deg]"
              />

              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="flex items-center gap-4 sm:gap-5">
                  {/* Glowing Live Patisserie Character Medallion */}
                  <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="shrink-0 rounded-2xl bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-md border border-emerald-200/30 p-1.5 shadow-xl"
                  >
                    <LivePatisserieCharacter characterIndex={quoteIdx} />
                  </motion.div>

                  <div className="space-y-1.5 min-h-[64px] flex flex-col justify-center">
                    <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#A7F3D0]">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                      </span>
                      <span>Anvika Kitchen Promise</span>
                      <Sparkles className="w-3 h-3 text-[#E6C994] animate-pulse" />
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.p
                        key={quoteIdx}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.4, ease: 'easeOut' }}
                        className="font-serif text-base sm:text-xl font-semibold text-[#FFFDF9] leading-snug max-w-2xl"
                      >
                        &ldquo;{kitchenDialogues[quoteIdx]}&rdquo;
                      </motion.p>
                    </AnimatePresence>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {[
                    { label: '100% Eggless', delay: 0 },
                    { label: '3-Hr Fresh Prep', delay: 0.35 },
                    { label: 'Zero Preservatives', delay: 0.7 },
                  ].map((tag) => (
                    <motion.span
                      key={tag.label}
                      animate={{ y: [0, -3, 0] }}
                      transition={{ duration: 2.6, delay: tag.delay, repeat: Infinity, ease: 'easeInOut' }}
                      className="px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-emerald-200/25 text-[11px] font-semibold text-white/95 shadow-sm"
                    >
                      {tag.label}
                    </motion.span>
                  ))}
                  <Link
                    href="/custom-cakes"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#A7F3D0] to-[#E6C994] text-[#0B1F1A] text-[11px] font-bold shadow-md hover:brightness-105 transition-all active:scale-95"
                  >
                    <span>Custom Studio</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>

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

          {/* OpenSea-style Ranked Cake Leaderboard Table */}
          {products.length > 0 && (
            <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-5">
                  {[
                    { id: 'trending', label: 'Trending' },
                    { id: 'top', label: 'Top Rated' },
                    { id: 'photo', label: 'Photo Cakes' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTableTab(t.id as 'trending' | 'top' | 'photo')}
                      className={`text-base sm:text-lg font-bold transition-colors ${
                        tableTab === t.id
                          ? 'text-[#111111]'
                          : 'text-neutral-400 hover:text-neutral-700'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <Link
                  href="/shop"
                  className="text-xs font-semibold text-neutral-500 hover:text-[#111111] flex items-center gap-1"
                >
                  <span>View all</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-100 text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                      <th className="pb-2.5 pr-3 w-8">#</th>
                      <th className="pb-2.5">Cake</th>
                      <th className="pb-2.5 text-right pr-3">Price</th>
                      <th className="pb-2.5 w-8 text-right" aria-label="Save" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {(tableTab === 'top'
                      ? [...products].sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0))
                      : tableTab === 'photo'
                      ? products.filter((p) => p.isPhotoCake)
                      : [...products].sort((a, b) => (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0))
                    )
                      .slice(0, 5)
                      .map((cake, idx) => {
                        const startPrice = Math.min(...cake.variants.map((v) => v.price));
                        const maxPrice = Math.max(...cake.variants.map((v) => v.price));
                        return (
                          <tr key={cake.id} className="hover:bg-neutral-50/70 transition-colors">
                            <td className="py-3 pr-3 text-xs font-bold text-neutral-700">
                              {idx + 1}
                            </td>
                            <td className="py-3">
                              <Link
                                href={`/product/${cake.slug}`}
                                className="flex items-center gap-3 group"
                              >
                                <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200/70 shrink-0">
                                  <Image
                                    src={cake.imageUrl}
                                    alt={cake.name}
                                    fill
                                    className="object-cover"
                                    unoptimized
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1">
                                    <span className="text-xs sm:text-sm font-bold text-[#111111] truncate group-hover:underline">
                                      {cake.name}
                                    </span>
                                    <BadgeCheck className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                                  </div>
                                  <p className="text-[11px] text-neutral-500 truncate">
                                    {cake.category} • Up to {formatPrice(maxPrice)}
                                  </p>
                                </div>
                              </Link>
                            </td>
                            <td className="py-3 text-right pr-3 whitespace-nowrap">
                              <p className="text-xs sm:text-sm font-bold text-[#111111]">
                                {formatPrice(startPrice)}
                              </p>
                              <p className="text-[11px] font-semibold text-[#16A34A]">
                                ★ 4.9 Eggless
                              </p>
                            </td>
                            <td className="py-3 text-right">
                              <button
                                type="button"
                                onClick={() => handleWishlist(cake.id)}
                                aria-label={`Save ${cake.name}`}
                                className="p-1.5 rounded-full text-neutral-400 hover:text-[#111111] hover:bg-neutral-100 transition-colors"
                              >
                                <Star className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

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

      {/* Klarna-style Coach Marks Popover */}
      {tourOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setTourOpen(false)}
        >
          <div
            className="relative w-full max-w-[360px] bg-white rounded-3xl shadow-2xl border border-neutral-200 mt-16"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Upward Pointer Triangle */}
            <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rotate-45 bg-[#EAEAEA]" />

            {/* Miniature UI Preview Header */}
            <div className="relative bg-[#EAEAEA] rounded-t-3xl overflow-hidden pt-5 px-5 pb-0">
              <div className="absolute top-0 right-0 w-24 h-28 bg-[#F9B4CE]" />
              <button
                type="button"
                onClick={() => setTourOpen(false)}
                aria-label="Close coach mark"
                className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-full bg-white hover:bg-neutral-100 text-[#111111] flex items-center justify-center shadow-sm"
              >
                <X className="w-4 h-4" />
              </button>

              {/* 3 Mini Tile Skeletons */}
              <div className="relative z-10 grid grid-cols-3 gap-2.5 pb-4 pr-12">
                {[0, 1, 2].map((box) => (
                  <div key={box} className="space-y-1.5">
                    <div className="h-12 rounded-xl bg-white shadow-sm" />
                    <div className="h-1.5 w-10 mx-auto rounded-full bg-white/90" />
                  </div>
                ))}
              </div>

              {/* Overlapping Mini Card */}
              <div className="relative z-10 ml-auto w-3/4 bg-white rounded-t-2xl p-4 shadow-md space-y-2">
                <div className="h-2 w-8 rounded-full bg-[#FDE047]" />
                <div className="h-2 w-28 rounded-full bg-[#111111]" />
                <div className="h-2 w-20 rounded-full bg-[#111111]" />
              </div>
            </div>

            {/* Coach Mark Text & Dots + Next Button */}
            <div className="p-6 space-y-5">
              {(() => {
                const slides = [
                  {
                    title: 'Essentials',
                    desc: 'Jump straight to Shop, Custom Studio, Lucknow PIN check, Offers, or Saved cakes in one tap.',
                  },
                  {
                    title: 'Same-day 3-hr slots',
                    desc: 'Verify your Gomti Nagar, Indira Nagar, or Chinhat PIN and pick a 10–1, 2–5, or 6–9 PM delivery window.',
                  },
                  {
                    title: '9-Step Custom Studio',
                    desc: 'Design tiered, photo-print, or themed 100% eggless cakes with live pricing and theme colors.',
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

      {/* Redbubble-style Illustrated Notification Opt-In Dialog */}
      {notifyDialogOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setNotifyDialogOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="notify-dialog-title"
            className="w-full max-w-[350px] bg-white rounded-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Illustrated Sky & Cake Header */}
            <div className="relative h-44 bg-[#CFE7F5] overflow-hidden flex items-end justify-center">
              <button
                type="button"
                onClick={() => setNotifyDialogOpen(false)}
                aria-label="Close dialog"
                className="absolute top-3.5 right-3.5 z-10 text-[#1E293B] hover:bg-white/60 p-1.5 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <svg viewBox="0 0 320 160" className="w-full h-full" aria-hidden="true">
                {/* Soft Clouds */}
                <path d="M0 95 Q40 65 85 90 Q120 55 170 85 Q215 60 265 92 Q295 75 320 95 V160 H0 Z" fill="#FFFFFF" fillOpacity="0.85" />
                {/* Background Hills / Crowd Silhouettes */}
                <circle cx="48" cy="145" r="34" fill="#1E293B" />
                <circle cx="115" cy="142" r="28" fill="#64748B" />
                <circle cx="215" cy="140" r="32" fill="#1E293B" />
                <circle cx="282" cy="145" r="30" fill="#64748B" />
                {/* Raised Hand Holding Phone with Cake Alert */}
                <rect x="148" y="88" width="16" height="58" rx="6" fill="#FBBF24" />
                <rect x="136" y="34" width="46" height="68" rx="8" fill="#334155" transform="rotate(6 159 68)" />
                <rect x="141" y="42" width="36" height="50" rx="4" fill="#F8FAFC" transform="rotate(6 159 68)" />
                <circle cx="159" cy="66" r="13" fill="#EC6874" />
                <path d="M153 68 H165 V72 H153 Z M155 62 H163 V67 H155 Z" fill="#FFFFFF" />
                <path d="M126 30 L131 36 M122 40 L129 41 M136 22 L138 29" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>

            {/* Content & Coral CTA */}
            <div className="p-6 text-center space-y-4">
              <div className="space-y-2">
                <h3 id="notify-dialog-title" className="text-xl font-bold text-[#1E293B]">
                  Not to be pushy, but...
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  Switch on celebration alerts for instant access to Lucknow delivery updates, fresh cake drops, and exclusive offers.
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
                        await Notification.requestPermission();
                      }
                      localStorage.setItem('anvika_alerts_opt_in', '1');
                    } catch {}
                    setNotifyDialogOpen(false);
                    showToast('Celebration alerts enabled!', 'success');
                  }}
                  className="w-full bg-[#EC6874] hover:bg-[#DF5663] text-white py-3.5 rounded-full text-sm font-bold shadow-sm transition-colors"
                >
                  Sign me up
                </button>

                <button
                  type="button"
                  onClick={() => setNotifyDialogOpen(false)}
                  className="w-full py-2 text-sm font-semibold text-[#EC6874] hover:text-[#C84452] transition-colors"
                >
                  Maybe Later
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
