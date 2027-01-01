'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingCart,
  ArrowRight,
  ChefHat,
  CheckCircle2,
  PackageCheck,
  Truck,
  Sparkles,
  Clock,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { CartItem } from './CakeCustomizerModal';
import LiveOrder3DIcon from './ui/LiveOrder3DIcon';

interface FloatingCartBarProps {
  items: CartItem[];
  onOpenCheckout: () => void;
  onOpenCart: () => void;
  selectedZone: string | null;
}

const FREE_DELIVERY_THRESHOLD = 499;
const ACTIVE_ORDER_STORAGE_KEY = 'anvika_active_order';

const ORDER_STAGE_META: Record<
  string,
  {
    label: string;
    hint: string;
    step: number;
    accentColor: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  PENDING: {
    label: 'Order Placed',
    hint: 'Waiting for kitchen confirmation',
    step: 1,
    accentColor: 'text-amber-300',
    Icon: Clock,
  },
  ORDER_PLACED: {
    label: 'Order Placed',
    hint: 'Kitchen received your order',
    step: 1,
    accentColor: 'text-amber-300',
    Icon: Clock,
  },
  ORDER_CONFIRMED: {
    label: 'Order Confirmed',
    hint: 'Chef is prepping your ingredients',
    step: 2,
    accentColor: 'text-emerald-300',
    Icon: CheckCircle2,
  },
  BAKING: {
    label: 'Baking Fresh',
    hint: '100% eggless sponge in the oven',
    step: 3,
    accentColor: 'text-[#F9B4CE]',
    Icon: ChefHat,
  },
  DECORATION: {
    label: 'Decorating Cake',
    hint: 'Frosting & custom finishing touches',
    step: 3,
    accentColor: 'text-[#F9B4CE]',
    Icon: Sparkles,
  },
  QUALITY_CHECK: {
    label: 'Quality Check',
    hint: 'Checking message & freshness',
    step: 4,
    accentColor: 'text-sky-300',
    Icon: PackageCheck,
  },
  READY_FOR_DISPATCH: {
    label: 'Ready for Dispatch',
    hint: 'Packed chilled & awaiting rider',
    step: 4,
    accentColor: 'text-emerald-300',
    Icon: PackageCheck,
  },
  DISPATCHED: {
    label: 'Out for Delivery',
    hint: 'Rider is on the way to you!',
    step: 5,
    accentColor: 'text-emerald-400',
    Icon: Truck,
  },
};

export default function FloatingCartBar({
  items,
  onOpenCheckout,
  onOpenCart,
}: FloatingCartBarProps) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - totalAmount);

  const [activeOrder, setActiveOrder] = useState<{
    orderNumber: string;
    orderStatus: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchActiveOrder = async () => {
      let savedOrderNumber: string | null = null;
      try {
        savedOrderNumber = localStorage.getItem(ACTIVE_ORDER_STORAGE_KEY);
      } catch {
        return;
      }

      if (!savedOrderNumber) {
        try {
          const meRes = await fetch('/api/customer/me', { cache: 'no-store' });
          if (meRes.ok) {
            const meData = await meRes.json();
            const liveOrder = (meData?.customer?.orders || []).find(
              (o: any) => o.orderStatus && o.orderStatus !== 'DELIVERED' && o.orderStatus !== 'CANCELLED'
            );
            if (liveOrder?.orderNumber) {
              savedOrderNumber = liveOrder.orderNumber;
              try {
                localStorage.setItem(ACTIVE_ORDER_STORAGE_KEY, liveOrder.orderNumber);
              } catch {}
              if (!cancelled) {
                setActiveOrder({
                  orderNumber: liveOrder.orderNumber,
                  orderStatus: liveOrder.orderStatus,
                });
              }
              return;
            }
          }
        } catch {}
        if (!cancelled) setActiveOrder(null);
        return;
      }

      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(savedOrderNumber)}`, {
          cache: 'no-store',
        });
        if (!res.ok) {
          if (res.status === 404) {
            try {
              localStorage.removeItem(ACTIVE_ORDER_STORAGE_KEY);
            } catch {}
            if (!cancelled) setActiveOrder(null);
          }
          return;
        }
        const data = await res.json();
        const status = data?.order?.orderStatus;
        if (!status || status === 'DELIVERED' || status === 'CANCELLED') {
          try {
            localStorage.removeItem(ACTIVE_ORDER_STORAGE_KEY);
          } catch {}
          if (!cancelled) setActiveOrder(null);
        } else if (!cancelled) {
          setActiveOrder({
            orderNumber: data.order.orderNumber || savedOrderNumber,
            orderStatus: status,
          });
        }
      } catch {
        // Ignore transient network errors during polling
      }
    };

    fetchActiveOrder();
    const handleOrderUpdate = () => {
      void fetchActiveOrder();
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void fetchActiveOrder();
      }
    };
    window.addEventListener('anvika-active-order-updated', handleOrderUpdate);
    window.addEventListener('focus', handleOrderUpdate);
    document.addEventListener('visibilitychange', handleVisibility);
    const interval = setInterval(fetchActiveOrder, 10000);

    return () => {
      cancelled = true;
      window.removeEventListener('anvika-active-order-updated', handleOrderUpdate);
      window.removeEventListener('focus', handleOrderUpdate);
      document.removeEventListener('visibilitychange', handleVisibility);
      clearInterval(interval);
    };
  }, []);

  if (itemCount === 0 && !activeOrder) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        key={itemCount > 0 ? 'cart-pill' : `order-pill-${activeOrder?.orderStatus}`}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: 'spring', damping: 24, stiffness: 260 }}
        className="fixed bottom-16 md:bottom-6 inset-x-0 z-40 px-4 flex justify-center pointer-events-none"
      >
        {itemCount > 0 ? (
          <div className="pointer-events-auto inline-flex items-center gap-2 bg-[#0F6E2E] hover:bg-[#0B5A25] text-white rounded-full p-1.5 pl-4 pr-2 shadow-[0_12px_32px_-6px_rgba(15,110,46,0.55)] transition-colors max-w-full">
            <button
              type="button"
              onClick={onOpenCart}
              className="flex items-center gap-2.5 py-1.5 pr-2 text-left cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 font-bold text-sm">
                <ShoppingCart className="w-5 h-5" />
                <span>{itemCount}</span>
              </span>

              <span className="text-xs sm:text-sm font-semibold whitespace-nowrap truncate max-w-[200px] sm:max-w-none">
                {remainingForFree > 0
                  ? `${formatPrice(totalAmount)} • Add ${formatPrice(remainingForFree)} for free delivery`
                  : `${formatPrice(totalAmount)} • Free delivery unlocked`}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenCheckout}
              className="inline-flex items-center gap-1 bg-white text-[#0F6E2E] hover:bg-neutral-100 px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition-colors cursor-pointer"
            >
              <span>Checkout</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : activeOrder ? (
          (() => {
            const meta = ORDER_STAGE_META[activeOrder.orderStatus] || {
              label: activeOrder.orderStatus.replace(/_/g, ' '),
              hint: 'Your order is in progress',
              step: 2,
              accentColor: 'text-[#F9B4CE]',
              Icon: ChefHat,
            };
            return (
              <Link
                href={`/track/${encodeURIComponent(activeOrder.orderNumber)}`}
                className="pointer-events-auto relative rounded-full p-[1.5px] bg-gradient-to-r from-emerald-400 via-[#F9B4CE] to-[#E6C994] shadow-[0_14px_36px_-6px_rgba(0,0,0,0.55)] max-w-full group"
              >
                <div className="relative overflow-hidden flex items-center gap-3 bg-gradient-to-r from-[#141414] via-[#22141B] to-[#111111] text-white rounded-full py-2 pl-3 pr-2">
                  {/* Subtle live shimmer sweep */}
                  <motion.div
                    aria-hidden="true"
                    animate={{ x: ['-120%', '240%'] }}
                    transition={{ duration: 3.6, repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[-20deg]"
                  />

                  {/* Animated 3D Stage Icon Badge */}
                  <div className="relative w-11 h-11 rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    <LiveOrder3DIcon status={activeOrder.orderStatus} />
                    <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 border border-[#141414]" />
                    </span>
                  </div>

                  {/* Live Stage Text + 5-Step Progress Bars */}
                  <div className="min-w-0 pr-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                        Live
                      </span>
                      <span className="text-[10px] text-white/40">•</span>
                      <span className="text-xs sm:text-[13px] font-bold text-white truncate max-w-[165px] sm:max-w-none">
                        #{activeOrder.orderNumber} · {meta.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <p className="text-[10px] sm:text-[11px] text-white/75 truncate max-w-[140px] sm:max-w-[220px]">
                        {meta.hint}
                      </p>
                      <div className="hidden sm:flex items-center gap-1 shrink-0" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <span
                            key={s}
                            className={`h-1 rounded-full transition-all ${
                              s <= meta.step ? 'w-3 bg-emerald-400' : 'w-1.5 bg-white/25'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Gradient Track CTA */}
                  <span className="inline-flex items-center gap-1 bg-gradient-to-r from-[#F9B4CE] to-[#E6C994] text-[#111111] px-3.5 py-2 rounded-full text-xs font-bold shrink-0 shadow-sm group-hover:brightness-105 transition">
                    <span>Track</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            );
          })()
        ) : null}
      </motion.div>
    </AnimatePresence>
  );
}
