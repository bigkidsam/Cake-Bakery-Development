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
        className={`sticky top-0 z-40 transition-all duration-300 border-b border-[#E8DFD5] ${
          scrolled ? 'bg-[#FAF7F2]/95 backdrop-blur-md shadow-sm' : 'bg-[#FAF7F2]'
        }`}
      >
        {/* Compact Announcement Bar */}
        {!scrolled && (
          <div className="bg-[#493329] text-[#FAF7F2] text-[11px] py-1.5 px-4 text-center font-medium flex items-center justify-center gap-2">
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
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div
              className={`relative rounded-full overflow-hidden border border-[#C5A477]/60 bg-[#FAF7F2] shadow-sm group-hover:scale-105 transition-all duration-300 shrink-0 ${
                scrolled ? 'w-10 h-10' : 'w-12 h-12'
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
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-bold tracking-tight text-[#30251F] font-serif">
                  Anvika Bakers
                </span>
                <span className="veg-indicator bg-white" title="Certified 100% Pure Veg">
                  <span className="veg-indicator-dot" />
                </span>
              </div>
              {!scrolled && (
                <p className="text-[11px] text-[#82756D] font-medium hidden sm:block">
                  Gomti Nagar, Lucknow • Luxury Eggless Patisserie
                </p>
              )}
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-[#30251F]">
            <Link href="/" className="hover:text-[#493329] transition-colors">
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
                className="inline-flex items-center gap-1 hover:text-[#493329] py-2 transition-colors"
              >
                <span>Shop</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#82756D]" />
              </Link>
              {shopDropdownOpen && (
                <div className="absolute left-0 top-full w-56 bg-white rounded-2xl border border-[#E8DFD5] shadow-xl p-2 space-y-0.5 z-50">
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
                      className="block px-3.5 py-2 rounded-xl text-xs font-medium text-[#30251F] hover:bg-[#FAF7F2] hover:text-[#493329]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link href="/custom-cakes" className="hover:text-[#493329] transition-colors inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#C5A477]" />
              <span>Custom Cake Studio</span>
            </Link>
            <Link href="/about" className="hover:text-[#493329] transition-colors">
              About
            </Link>
            <Link href="/contact" className="hover:text-[#493329] transition-colors">
              Contact
            </Link>
          </nav>

          {/* Delivery Zone Pill */}
          <button
            onClick={() => setIsPincodeOpen(true)}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F0E9DF] border border-[#E8DFD5] text-[#30251F] text-xs font-medium hover:border-[#C5A477] transition-colors shrink-0"
          >
            <MapPin className="w-3.5 h-3.5 text-[#493329]" />
            <span className="max-w-[140px] truncate">{selectedZone || 'Lucknow Delivery'}</span>
          </button>

          {/* Right Utility Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/shop"
              className="p-2 rounded-full text-[#30251F] hover:bg-[#F0E9DF] transition-colors hidden sm:inline-flex"
              aria-label="Search Cakes"
            >
              <Search className="w-4 h-4" />
            </Link>

            <Link
              href="/account?tab=wishlist"
              className="p-2 rounded-full text-[#30251F] hover:bg-[#F0E9DF] transition-colors hidden sm:inline-flex"
              aria-label="Wishlist"
            >
              <Heart className="w-4 h-4" />
            </Link>

            <Link
              href={customer ? '/account' : '/login'}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#30251F] hover:bg-[#F0E9DF] px-2.5 py-2 rounded-full transition-colors"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">
                {customer ? customer.fullName.split(' ')[0] : 'Account'}
              </span>
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 bg-[#493329] hover:bg-[#30251F] text-[#FAF7F2] px-3.5 sm:px-4 py-2 rounded-full font-medium text-xs sm:text-sm shadow-sm transition-all"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-4 h-4 text-[#C5A477]" />
              <span className="hidden sm:inline">Bag</span>
              {cartCount > 0 && (
                <span className="bg-[#D8A9A5] text-[#30251F] text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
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

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#FAF7F2] border-t border-[#E8DFD5] px-4 py-4 space-y-2 text-sm font-medium text-[#30251F]">
            <Link href="/shop" onClick={() => setMobileMenuOpen(false)} className="block py-2 border-b border-[#E8DFD5]/60">
              Shop All Cakes
            </Link>
            <Link href="/custom-cakes" onClick={() => setMobileMenuOpen(false)} className="block py-2 border-b border-[#E8DFD5]/60">
              Custom Cake Studio
            </Link>
            <Link href="/track" onClick={() => setMobileMenuOpen(false)} className="block py-2 border-b border-[#E8DFD5]/60">
              Track Order
            </Link>
            <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="block py-2 border-b border-[#E8DFD5]/60">
              About Anvika Bakers
            </Link>
            <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="block py-2">
              Contact Us
            </Link>
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#E8DFD5] px-2 py-1.5 flex items-center justify-around text-[10px] font-medium text-[#82756D]">
        <Link href="/" className={`flex flex-col items-center gap-0.5 px-3 py-1 ${pathname === '/' ? 'text-[#493329] font-bold' : ''}`}>
          <Home className="w-4 h-4" />
          <span>Home</span>
        </Link>
        <Link href="/shop" className={`flex flex-col items-center gap-0.5 px-3 py-1 ${pathname === '/shop' ? 'text-[#493329] font-bold' : ''}`}>
          <Grid className="w-4 h-4" />
          <span>Shop</span>
        </Link>
        <Link href="/custom-cakes" className={`flex flex-col items-center gap-0.5 px-3 py-1 ${pathname === '/custom-cakes' ? 'text-[#493329] font-bold' : ''}`}>
          <Sparkles className="w-4 h-4" />
          <span>Studio</span>
        </Link>
        <Link href="/account?tab=wishlist" className="flex flex-col items-center gap-0.5 px-3 py-1">
          <Heart className="w-4 h-4" />
          <span>Wishlist</span>
        </Link>
        <Link href={customer ? '/account' : '/login'} className={`flex flex-col items-center gap-0.5 px-3 py-1 ${pathname === '/account' ? 'text-[#493329] font-bold' : ''}`}>
          <User className="w-4 h-4" />
          <span>Account</span>
        </Link>
      </nav>
    </>
  );
}
