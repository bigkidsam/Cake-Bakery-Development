'use client';

import React from 'react';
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

  return (
    <div className="min-h-screen flex flex-col bg-cream text-charcoal">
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
