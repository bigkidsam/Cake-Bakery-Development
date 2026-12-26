'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem } from '@/components/CakeCustomizerModal';

interface CustomerSummary {
  id: string;
  fullName: string;
  email: string;
  phone: string;
}

export type FulfillmentMode = 'delivery' | 'pickup';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  selectedZone: string | null;
  setSelectedZone: (zone: string | null) => void;
  fulfillmentMode: FulfillmentMode;
  setFulfillmentMode: (mode: FulfillmentMode) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  isPincodeOpen: boolean;
  setIsPincodeOpen: (open: boolean) => void;
  customer: CustomerSummary | null;
  refreshCustomer: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedZone, setSelectedZone] = useState<string | null>('Gomti Nagar (226010)');
  const [fulfillmentMode, setFulfillmentMode] = useState<FulfillmentMode>('delivery');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isPincodeOpen, setIsPincodeOpen] = useState(false);
  const [customer, setCustomer] = useState<CustomerSummary | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('anvika_cart');
      if (saved) setCartItems(JSON.parse(saved));
      const savedZone = localStorage.getItem('anvika_zone');
      if (savedZone) setSelectedZone(savedZone);
      const savedMode = localStorage.getItem('anvika_fulfillment');
      if (savedMode === 'delivery' || savedMode === 'pickup') setFulfillmentMode(savedMode);
    } catch {}
    setHydrated(true);
    refreshCustomer();
  }, []);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem('anvika_cart', JSON.stringify(cartItems));
    }
  }, [cartItems, hydrated]);

  useEffect(() => {
    if (hydrated && selectedZone) {
      localStorage.setItem('anvika_zone', selectedZone);
    }
  }, [selectedZone, hydrated]);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem('anvika_fulfillment', fulfillmentMode);
    }
  }, [fulfillmentMode, hydrated]);

  const refreshCustomer = async () => {
    try {
      const res = await fetch('/api/customer/me');
      if (res.ok) {
        const data = await res.json();
        setCustomer(data.customer || null);
      } else {
        setCustomer(null);
      }
    } catch {
      setCustomer(null);
    }
  };

  const addToCart = (item: CartItem) => {
    setCartItems((prev) => [...prev, item]);
  };

  const removeFromCart = (id: string) => {
    setCartItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const newQty = Math.max(1, item.quantity + delta);
        const unit = item.totalPrice / item.quantity;
        return { ...item, quantity: newQty, totalPrice: Math.round(unit * newQty) };
      })
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        selectedZone,
        setSelectedZone,
        fulfillmentMode,
        setFulfillmentMode,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        isPincodeOpen,
        setIsPincodeOpen,
        customer,
        refreshCustomer,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
