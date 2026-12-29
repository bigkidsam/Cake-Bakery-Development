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
  { label: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  PENDING: { label: 'Order Received', Icon: Clock },
  ORDER_PLACED: { label: 'Order Placed', Icon: Clock },
  ORDER_CONFIRMED: { label: 'Confirmed by Kitchen', Icon: CheckCircle2 },
  BAKING: { label: 'Baking Fresh', Icon: ChefHat },
  DECORATION: { label: 'Decorating Cake', Icon: Sparkles },
  QUALITY_CHECK: { label: 'Quality Check', Icon: PackageCheck },
  READY_FOR_DISPATCH: { label: 'Ready for Dispatch', Icon: PackageCheck },
  DISPATCHED: { label: 'Out for Delivery', Icon: Truck },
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
    window.addEventListener('anvika-active-order-updated', handleOrderUpdate);
    const interval = setInterval(fetchActiveOrder, 20000);

    return () => {
      cancelled = true;
      window.removeEventListener('anvika-active-order-updated', handleOrderUpdate);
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
              Icon: ChefHat,
            };
            const StageIcon = meta.Icon;
            return (
              <Link
                href={`/track/${encodeURIComponent(activeOrder.orderNumber)}`}
                className="pointer-events-auto inline-flex items-center gap-3 bg-[#111111] hover:bg-black text-white rounded-full p-1.5 pl-3.5 pr-2 shadow-[0_12px_32px_-6px_rgba(0,0,0,0.45)] border border-white/10 transition-colors max-w-full"
              >
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                </span>

                <StageIcon className="w-4 h-4 text-[#F9B4CE] shrink-0" />

                <span className="text-xs sm:text-sm font-semibold whitespace-nowrap truncate max-w-[210px] sm:max-w-none">
                  #{activeOrder.orderNumber} • {meta.label}
                </span>

                <span className="inline-flex items-center gap-1 bg-white text-[#111111] px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0">
                  <span>Track</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            );
          })()
        ) : null}
      </motion.div>
    </AnimatePresence>
  );
}
