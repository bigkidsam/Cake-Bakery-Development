'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, Trash2, ShoppingBag, ArrowRight, Plus, Minus, Sparkles } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { CartItem } from './CakeCustomizerModal';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onRemoveItem: (id: string) => void;
  onProceedToCheckout: () => void;
}

const FREE_DELIVERY_THRESHOLD = 499;

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onRemoveItem,
  onProceedToCheckout,
}: CartDrawerProps) {
  const { updateQuantity } = useCart();
  const [fulfillment, setFulfillment] = useState<'delivery' | 'pickup'>('delivery');

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-black/55 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="absolute inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Top Bar with DoorDash-style Delivery | Pickup Segmented Control */}
          <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart"
              className="text-[#111111] hover:bg-neutral-100 p-1.5 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div
              role="tablist"
              aria-label="Fulfillment mode"
              className="bg-[#EDEDED] p-1 rounded-full grid grid-cols-2 w-52"
            >
              {[
                { id: 'delivery', label: 'Delivery' },
                { id: 'pickup', label: 'Pickup' },
              ].map((tab) => {
                const active = fulfillment === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFulfillment(tab.id as 'delivery' | 'pickup')}
                    className={`py-1.5 rounded-full text-xs font-semibold transition-all ${
                      active
                        ? 'bg-[#111111] text-white shadow-sm'
                        : 'text-[#111111] hover:text-neutral-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="w-8" />
          </div>

          {/* Bakery Sub-header */}
          <div className="px-5 py-3 border-b border-neutral-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#111111]">Anvika Bakers</h2>
              <p className="text-[11px] text-neutral-500">
                {fulfillment === 'delivery'
                  ? '3-hour scheduled delivery • Gomti Nagar'
                  : 'Self-pickup • Gomti Nagar Kitchen, Lucknow'}
              </p>
            </div>
            <Link
              href="/shop"
              onClick={onClose}
              aria-label="Browse shop"
              className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-[#111111]"
            >
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
                <div className="w-16 h-16 rounded-full bg-neutral-100 text-[#111111] flex items-center justify-center">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-[#111111]">
                  Your bag is currently empty
                </h3>
                <p className="text-xs text-neutral-500">
                  Explore our 100% pure veg cakes and customize your favorite flavors!
                </p>
                <Link
                  href="/shop"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 bg-[#111111] text-white px-5 py-2.5 rounded-full text-xs font-semibold"
                >
                  <span>Browse Cakes</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <>
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 border-b border-neutral-100 last:border-none space-y-2"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
                        <Image
                          src={item.imageUrl}
                          alt={item.productName}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-[#111111] truncate">
                          {item.productName}
                        </h4>
                        <p className="text-xs text-neutral-500">
                          {item.weightLabel}
                          {item.selectedFlavor ? ` • ${item.selectedFlavor}` : ''}
                        </p>
                        <p className="text-xs font-bold text-[#111111] mt-0.5">
                          {formatPrice(item.totalPrice)}
                        </p>
                      </div>

                      {/* DoorDash-style Pill Quantity Stepper */}
                      <div className="inline-flex items-center gap-2 bg-neutral-100 rounded-full px-2 py-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            item.quantity <= 1 ? onRemoveItem(item.id) : updateQuantity(item.id, -1)
                          }
                          aria-label={item.quantity <= 1 ? 'Remove item' : 'Decrease quantity'}
                          className="w-6 h-6 rounded-full hover:bg-white flex items-center justify-center text-[#111111] transition-colors"
                        >
                          {item.quantity <= 1 ? (
                            <Trash2 className="w-3.5 h-3.5" />
                          ) : (
                            <Minus className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <span className="text-xs font-bold text-[#111111] min-w-[14px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, 1)}
                          aria-label="Increase quantity"
                          className="w-6 h-6 rounded-full hover:bg-white flex items-center justify-center text-[#111111] transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {item.cakeMessage && (
                      <div className="text-[11px] bg-neutral-50 text-neutral-700 border border-neutral-200/80 px-2.5 py-1 rounded-lg">
                        <span className="font-semibold">Piped Message:</span> &ldquo;{item.cakeMessage}&rdquo;
                      </div>
                    )}

                    {item.selectedAddons.length > 0 && (
                      <div className="text-[11px] text-neutral-600 bg-neutral-50 px-2.5 py-1 rounded-lg">
                        <span className="font-semibold">Add-ons:</span>{' '}
                        {item.selectedAddons.map((a) => a.name).join(', ')}
                      </div>
                    )}
                  </div>
                ))}

                <div className="flex justify-end pt-1">
                  <Link
                    href="/shop"
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 bg-[#EDEDED] hover:bg-neutral-200 text-[#111111] px-4 py-2 rounded-full text-xs font-semibold transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add more items</span>
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* Footer Checkout CTA */}
          {items.length > 0 && (
            <div className="border-t border-neutral-100 bg-white">
              {fulfillment === 'delivery' && (
                <>
                  <div className="bg-[#0F6E6E] text-white px-5 py-2 text-xs font-semibold flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {remainingForFree === 0
                        ? 'Free Gomti Nagar delivery unlocked!'
                        : `Add ${formatPrice(remainingForFree)} more for free delivery`}
                    </span>
                  </div>
                  <div className="h-1 bg-neutral-200 w-full">
                    <div
                      className="h-full bg-[#0F6E6E] transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </>
              )}

              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-600 font-medium">Subtotal</span>
                  <span className="text-lg font-bold text-[#111111]">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onProceedToCheckout();
                  }}
                  className="w-full bg-[#111111] hover:bg-black active:scale-[0.99] text-white py-3.5 px-6 rounded-full font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
