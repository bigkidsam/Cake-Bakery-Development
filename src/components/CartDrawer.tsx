'use client';

import React from 'react';
import Image from 'next/image';
import { X, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { CartItem } from './CakeCustomizerModal';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onRemoveItem: (id: string) => void;
  onProceedToCheckout: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onRemoveItem,
  onProceedToCheckout,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-5 border-b border-bakery-100 flex items-center justify-between bg-bakery-50/50">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-bakery-600" />
              <h2 className="text-lg font-bold text-bakery-950 font-serif">
                Your Fresh Cake Bag ({items.length})
              </h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
                <div className="w-16 h-16 rounded-full bg-bakery-100 text-bakery-500 flex items-center justify-center">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-bakery-950">
                  Your bag is currently empty
                </h3>
                <p className="text-xs text-bakery-600">
                  Explore our artisanal 100% pure veg cakes and customize your favorite flavors!
                </p>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl border border-bakery-200 bg-white shadow-sm space-y-2 relative"
                >
                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="absolute top-3 right-3 text-gray-400 hover:text-red-600 p-1 rounded-lg"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="flex gap-3">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-bakery-100 shrink-0">
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                    <div className="pr-6 flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-bakery-950 truncate">
                        {item.productName}
                      </h4>
                      <p className="text-xs text-bakery-600 font-semibold">
                        Weight: {item.weightLabel} • Qty: {item.quantity}
                      </p>
                      <p className="text-xs font-bold text-bakery-700 mt-1">
                        {formatPrice(item.totalPrice)}
                      </p>
                    </div>
                  </div>

                  {/* Custom Message Tag */}
                  {item.cakeMessage && (
                    <div className="text-[11px] bg-roseGold-50 text-roseGold-900 border border-roseGold-200 px-2.5 py-1 rounded-lg">
                      <span className="font-semibold">Piped Message:</span> &ldquo;
                      {item.cakeMessage}&rdquo;
                    </div>
                  )}

                  {/* Add-ons list */}
                  {item.selectedAddons.length > 0 && (
                    <div className="text-[11px] text-bakery-700 bg-bakery-50 p-2 rounded-lg space-y-0.5">
                      <span className="font-semibold">Add-ons:</span>{' '}
                      {item.selectedAddons.map((a) => a.name).join(', ')}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Footer Checkout CTA */}
          {items.length > 0 && (
            <div className="p-5 border-t border-bakery-100 bg-white space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-bakery-800 font-medium">Subtotal</span>
                <span className="text-lg font-bold text-bakery-950 font-sans">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <p className="text-[11px] text-bakery-600 flex items-center gap-1">
                <span className="veg-indicator">
                  <span className="veg-indicator-dot" />
                </span>
                <span>Fresh preparation in Gomti Nagar • Delivered in 3-hour slots</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onProceedToCheckout();
                }}
                className="w-full bg-bakery-600 hover:bg-bakery-700 active:scale-[0.98] text-white py-3.5 px-6 rounded-2xl font-bold text-sm shadow-xl shadow-bakery-600/25 flex items-center justify-center gap-2 transition-all"
              >
                <span>Select Delivery Slot &amp; Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
