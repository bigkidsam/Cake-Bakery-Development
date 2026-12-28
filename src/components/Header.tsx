'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  ShoppingBag,
  MapPin,
  User,
  Heart,
  Search,
  ChevronDown,
  Menu,
  X,
  Home,
  Sparkles,
  Grid,
  LayoutGrid,
  Receipt,
  Store,
  Lock,
  ShieldCheck,
  HelpCircle,
  FileText,
  Tag,
  Camera,
  Truck,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function Header() {
  const pathname = usePathname();
  const { cartItems, setIsCartOpen, setIsPincodeOpen, selectedZone, customer } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [shopDropdownOpen, setShopDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 border-b border-neutral-200/80 ${
          scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm' : 'bg-[#FAFAFC]'
        }`}
      >
        {/* Compact Announcement Bar */}
        {!scrolled && (
          <div className="bg-[#111111] text-white text-[11px] py-1.5 px-4 text-center font-medium flex items-center justify-center gap-2">
            <span className="veg-indicator bg-white">
              <span className="veg-indicator-dot" />
            </span>
            <span>
              100% Pure Vegetarian &amp; Eggless Patisserie • Fresh Same-Day Delivery in Gomti Nagar, Lucknow
            </span>
          </div>
        )}

        {/* Main Navigation */}
        <div
          className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 transition-all duration-300 ${
            scrolled ? 'h-16' : 'h-20'
          }`}
        >
          {/* Left Menu Trigger + Brand Logo */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open side navigation"
              className="p-2 rounded-full bg-white border border-neutral-200/80 text-[#111111] hover:bg-neutral-100 shadow-sm transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>

            <Link href="/" className="flex items-center gap-2.5 group shrink-0">
              <div
                className={`relative rounded-full overflow-hidden border border-neutral-200 bg-white shadow-sm group-hover:scale-105 transition-all duration-300 shrink-0 ${
                  scrolled ? 'w-9 h-9' : 'w-11 h-11'
                }`}
              >
                <Image
                  src="/images/anvika-logo.jpg"
                  alt="Anvika Bakers — Home Baked Cakes"
                  fill
                  className="object-cover"
                  priority
                  unoptimized
                />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg sm:text-xl font-bold tracking-tight text-[#111111] font-serif whitespace-nowrap">
                    Anvika Bakers
                  </span>
                  <span className="veg-indicator bg-white" title="Certified 100% Pure Veg">
                    <span className="veg-indicator-dot" />
                  </span>
                </div>
                {!scrolled && (
                  <p className="text-[11px] text-neutral-500 font-medium hidden sm:block whitespace-nowrap">
                    Gomti Nagar, Lucknow
                  </p>
                )}
              </div>
            </Link>
          </div>

          {/* Centered Pill Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 bg-white border border-neutral-200/80 rounded-full px-2 py-1 shadow-sm text-xs font-semibold text-[#111111]">
            <Link
              href="/"
              className={`px-3.5 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                pathname === '/' ? 'bg-[#111111] text-white' : 'hover:bg-neutral-100 text-neutral-700'
              }`}
            >
              Home
            </Link>

            {/* Shop Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setShopDropdownOpen(true)}
              onMouseLeave={() => setShopDropdownOpen(false)}
            >
              <Link
                href="/shop"
                className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                  pathname.startsWith('/shop')
                    ? 'bg-[#111111] text-white'
                    : 'hover:bg-neutral-100 text-neutral-700'
                }`}
              >
                <span>Shop</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </Link>
              {shopDropdownOpen && (
                <div className="absolute left-0 top-full pt-1.5 w-56 z-50">
                  <div className="bg-white rounded-2xl border border-neutral-200 shadow-xl p-2 space-y-0.5">
                    {[
                      { href: '/shop', label: 'Shop All Cakes' },
                      { href: '/shop?category=birthday', label: 'Birthday Cakes' },
                      { href: '/shop?category=anniversary', label: 'Anniversary Cakes' },
                      { href: '/shop?category=bento', label: 'Bento Cakes' },
                      { href: '/shop?category=jar', label: 'Jar Cakes' },
                      { href: '/shop?category=cupcake', label: 'Cupcakes' },
                      { href: '/shop?category=wedding', label: 'Wedding Cakes' },
                      { href: '/shop?category=photo-cake', label: 'Edible Photo Cakes' },
                    ].map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setShopDropdownOpen(false)}
                        className="block px-3.5 py-2 rounded-xl text-xs font-medium text-[#111111] hover:bg-neutral-100"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/custom-cakes"
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                pathname.startsWith('/custom-cakes')
                  ? 'bg-[#111111] text-white'
                  : 'hover:bg-neutral-100 text-neutral-700'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#EC4899]" />
              <span>Custom Studio</span>
            </Link>

            <Link
              href="/about"
              className={`px-3.5 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                pathname === '/about' ? 'bg-[#111111] text-white' : 'hover:bg-neutral-100 text-neutral-700'
              }`}
            >
              About
            </Link>

            <Link
              href="/contact"
              className={`px-3.5 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                pathname === '/contact' ? 'bg-[#111111] text-white' : 'hover:bg-neutral-100 text-neutral-700'
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Delivery Zone Pill */}
          <button
            onClick={() => setIsPincodeOpen(true)}
            className="hidden xl:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-neutral-200/80 text-[#111111] text-xs font-semibold shadow-sm hover:border-neutral-300 transition-colors shrink-0 whitespace-nowrap"
          >
            <MapPin className="w-3.5 h-3.5 text-[#E11D48]" />
            <span className="max-w-[130px] truncate">{selectedZone || 'Lucknow Delivery'}</span>
          </button>

          {/* Right Utility Icons */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/account?tab=wishlist"
              className="w-9 h-9 rounded-full bg-white border border-neutral-200/80 text-[#111111] hover:bg-neutral-100 shadow-sm transition-colors hidden sm:inline-flex items-center justify-center"
              aria-label="Wishlist"
            >
              <Heart className="w-4 h-4" />
            </Link>

            <Link
              href={customer ? '/account' : '/login'}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] bg-white border border-neutral-200/80 hover:bg-neutral-100 px-3 py-2 rounded-full shadow-sm transition-colors whitespace-nowrap"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">
                {customer ? customer.fullName.split(' ')[0] : 'Account'}
              </span>
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 bg-[#111111] hover:bg-black text-white px-3.5 sm:px-4 py-2 rounded-full font-medium text-xs sm:text-sm shadow-sm transition-all"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-4 h-4 text-[#F9B4CE]" />
              <span className="hidden sm:inline">Bag</span>
              {cartCount > 0 && (
                <span className="bg-[#F9B4CE] text-[#111111] text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-[#30251F] hover:bg-[#F0E9DF]"
              aria-label="Toggle Mobile Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Walmart-style Left Slide-Over Side Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-[310px] sm:w-[340px] max-w-[85vw] bg-white h-full shadow-2xl overflow-y-auto flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Greeting */}
            <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src={`https://api.dicebear.com/11.x/gaze-3d/svg?seed=${encodeURIComponent(
                    customer ? customer.fullName : 'anvika'
                  )}`}
                  alt={customer ? customer.fullName : 'Anvika Avatar'}
                  className="w-8 h-8 rounded-full bg-neutral-100 border border-neutral-200 object-cover shrink-0"
                />
                <span className="text-lg font-bold text-[#111111]">
                  Hi {customer ? customer.fullName.split(' ')[0] : 'Anvika'}!
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close side navigation"
                className="p-1.5 rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-[#111111]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Highlighted Mode Cards */}
            <div className="border-b border-neutral-200">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsPincodeOpen(true);
                }}
                className="w-full px-5 py-3.5 text-left hover:bg-neutral-50 transition-colors"
              >
                <p className="text-sm font-bold text-[#111111]">Pickup &amp; delivery</p>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Same-day 3-hr Lucknow slots
                </p>
              </button>

              <Link
                href="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-5 py-3.5 bg-[#EAF2FE] border-l-4 border-[#1D4ED8] text-left"
              >
                <p className="text-sm font-bold text-[#111111]">Anvika Bakers</p>
                <p className="text-xs text-neutral-700 mt-0.5">
                  Shop 100% eggless cakes &amp; custom studio
                </p>
              </Link>
            </div>

            {/* Group 1: Storefront */}
            <div className="px-5 py-4 border-b border-neutral-100 space-y-1">
              <p className="text-xs font-bold text-[#111111] pb-1.5">Anvika Bakers</p>
              {[
                { href: '/shop', label: 'Shop by category', icon: LayoutGrid },
                { href: '/custom-cakes', label: 'Custom Cake Studio', icon: Sparkles },
                { href: '/shop?category=bestseller', label: 'Bestsellers & Deals', icon: Tag },
                { href: '/shop?category=photo-cake', label: 'Edible Photo Cakes', icon: Camera },
                { href: '/delivery-info', label: 'Delivery Slots & Info', icon: Truck },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 py-2 px-2 -mx-2 rounded-xl text-sm text-[#111111] hover:bg-neutral-50 transition-colors"
                  >
                    <span className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#111111] stroke-[2]" />
                    </span>
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Group 2: Account & Location */}
            <div className="px-5 py-4 border-b border-neutral-100 space-y-1">
              <p className="text-xs font-bold text-[#111111] pb-1.5">Account</p>
              <Link
                href={customer ? '/account' : '/login'}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3.5 py-2.5 px-2 -mx-2 rounded-xl text-sm text-[#111111] hover:bg-neutral-50 transition-colors"
              >
                <User className="w-4 h-4 text-neutral-700 shrink-0" />
                <span>{customer ? 'Account & Rewards' : 'Sign in / Account'}</span>
              </Link>
              <Link
                href="/track"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3.5 py-2.5 px-2 -mx-2 rounded-xl text-sm text-[#111111] hover:bg-neutral-50 transition-colors"
              >
                <Receipt className="w-4 h-4 text-neutral-700 shrink-0" />
                <span>Track order history</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsPincodeOpen(true);
                }}
                className="w-full flex items-center gap-3.5 py-2.5 px-2 -mx-2 rounded-xl text-sm text-[#111111] hover:bg-neutral-50 transition-colors text-left"
              >
                <MapPin className="w-4 h-4 text-neutral-700 shrink-0" />
                <span className="truncate">Your location: {selectedZone || '226010'}</span>
              </button>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3.5 py-2.5 px-2 -mx-2 rounded-xl text-sm text-[#111111] hover:bg-neutral-50 transition-colors"
              >
                <Store className="w-4 h-4 text-neutral-700 shrink-0" />
                <span>Kitchen: Gomti Nagar, Lucknow</span>
              </Link>
            </div>

            {/* Group 3: Privacy & Policies */}
            <div className="px-5 py-4 space-y-1">
              <p className="text-xs font-bold text-[#111111] pb-1.5">Privacy &amp; Info</p>
              {[
                { href: '/privacy-policy', label: 'Privacy policy', icon: Lock },
                { href: '/refund-policy', label: 'Refund policy', icon: ShieldCheck },
                { href: '/terms', label: 'Terms & conditions', icon: FileText },
                { href: '/faq', label: 'Help & FAQ', icon: HelpCircle },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 py-2 px-2 -mx-2 rounded-xl text-sm text-[#111111] hover:bg-neutral-50 transition-colors"
                  >
                    <span className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#111111] stroke-[2]" />
                    </span>
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </aside>
        </div>
      )}

      {/* Klarna-style Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-neutral-200 px-2 py-2 flex items-center justify-around"
      >
        {[
          { href: '/', label: 'Home', icon: Home, active: pathname === '/' },
          { href: '/shop', label: 'Shop', icon: ShoppingBag, active: pathname.startsWith('/shop') },
          { href: '/track', label: 'Orders', icon: Receipt, active: pathname.startsWith('/track') },
          { href: '/custom-cakes', label: 'Studio', icon: Sparkles, active: pathname.startsWith('/custom-cakes') },
          {
            href: customer ? '/account' : '/login',
            label: 'You',
            icon: User,
            active: pathname.startsWith('/account') || pathname.startsWith('/login'),
          },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.label}
              href={tab.href}
              className={`flex flex-col items-center gap-1 px-3 py-0.5 transition-colors ${
                tab.active ? 'text-[#111111] font-bold' : 'text-neutral-500 font-medium hover:text-[#111111]'
              }`}
            >
              <span
                className={`px-3 py-1 rounded-full transition-colors ${
                  tab.active ? 'bg-neutral-100' : ''
                }`}
              >
                <Icon className={`w-5 h-5 ${tab.active ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
              </span>
              <span className="text-[10px] leading-none">{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
