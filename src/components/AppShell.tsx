'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import CheckoutModal from '@/components/CheckoutModal';
import PincodeChecker from '@/components/PincodeChecker';
import FloatingCartBar from '@/components/FloatingCartBar';
import AICakeConcierge from '@/components/AICakeConcierge';
import { useCart } from '@/context/CartContext';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const {
    cartItems,
    removeFromCart,
    clearCart,
    selectedZone,
    setSelectedZone,
    isCartOpen,
    setIsCartOpen,
    isCheckoutOpen,
    setIsCheckoutOpen,
    isPincodeOpen,
    setIsPincodeOpen,
  } = useCart();

  const [showTopBanner, setShowTopBanner] = useState(false);

  useEffect(() => {
    try {
      const dismissed = sessionStorage.getItem('anvika_top_banner_dismissed');
      if (!dismissed) setShowTopBanner(true);
    } catch {
      setShowTopBanner(true);
    }
  }, []);

  const dismissBanner = () => {
    setShowTopBanner(false);
    try {
      sessionStorage.setItem('anvika_top_banner_dismissed', '1');
    } catch {}
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream text-charcoal">
      {/* Attractive Gradient Top Notice Banner */}
      {showTopBanner && (
        <div
          role="status"
          className="bg-gradient-to-r from-[#FFE1E8] via-[#FCE8F3] to-[#EBE3FC] text-[#111111] border-b border-rose-200/70"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="relative w-8 h-8 rounded-full overflow-hidden ring-2 ring-white shadow-sm shrink-0">
                <Image
                  src="/images/hero-cake.jpg"
                  alt="Freshly baked cake"
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
              <span className="inline-flex items-center gap-1.5 bg-[#111111] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] animate-pulse" />
                <span>Live Slots</span>
              </span>
              <p className="text-xs sm:text-[13px] text-[#111111] truncate sm:whitespace-normal">
                <strong className="font-bold">Same-day Lucknow delivery:</strong>{' '}
                <span className="text-neutral-700">
                  3-hr fresh prep in Gomti Nagar • Slots at 10–1, 2–5 &amp; 6–9 PM
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsPincodeOpen(true)}
                className="hidden sm:inline-flex items-center bg-white/90 hover:bg-white text-[#111111] border border-neutral-200/80 text-[11px] font-bold px-3 py-1 rounded-full shadow-sm transition-colors"
              >
                Check PIN
              </button>
              <button
                type="button"
                onClick={dismissBanner}
                aria-label="Dismiss notice"
                className="text-neutral-600 hover:text-[#111111] hover:bg-black/5 p-1 rounded-full transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <Header />
      <main className="flex-1">{children}</main>
      <Footer />

      <FloatingCartBar
        items={cartItems}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenCheckout={() => setIsCheckoutOpen(true)}
        selectedZone={selectedZone}
      />

      <AICakeConcierge />

      <PincodeChecker
        isOpen={isPincodeOpen}
        onClose={() => setIsPincodeOpen(false)}
        onSelectZone={(z) => setSelectedZone(z)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onRemoveItem={removeFromCart}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        onOrderSuccess={clearCart}
      />
    </div>
  );
}
