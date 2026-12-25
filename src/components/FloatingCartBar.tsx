'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, ArrowRight } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { CartItem } from './CakeCustomizerModal';

interface FloatingCartBarProps {
  items: CartItem[];
  onOpenCheckout: () => void;
  onOpenCart: () => void;
  selectedZone: string | null;
}

const FREE_DELIVERY_THRESHOLD = 499;

export default function FloatingCartBar({
  items,
  onOpenCheckout,
  onOpenCart,
}: FloatingCartBarProps) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - totalAmount);

  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', damping: 24, stiffness: 260 }}
      className="fixed bottom-16 md:bottom-6 inset-x-0 z-40 px-4 flex justify-center pointer-events-none"
    >
      <div className="pointer-events-auto inline-flex items-center gap-2 bg-[#0F6E2E] hover:bg-[#0B5A25] text-white rounded-full p-1.5 pl-4 pr-2 shadow-[0_12px_32px_-6px_rgba(15,110,46,0.55)] transition-colors max-w-full">
        <button
          type="button"
          onClick={onOpenCart}
          className="flex items-center gap-2.5 py-1.5 pr-2 text-left"
        >
          <span className="inline-flex items-center gap-1.5 font-bold text-sm">
            <ShoppingCart className="w-5 h-5" />
            <span>{itemCount}</span>
          </span>

          <span className="text-xs sm:text-sm font-semibold whitespace-nowrap truncate max-w-[210px] sm:max-w-none">
            {itemCount === 0
              ? `Spend ${formatPrice(FREE_DELIVERY_THRESHOLD)} for free delivery`
              : remainingForFree > 0
              ? `${formatPrice(totalAmount)} • Add ${formatPrice(remainingForFree)} for free delivery`
              : `${formatPrice(totalAmount)} • Free delivery unlocked`}
          </span>
        </button>

        {itemCount > 0 && (
          <button
            type="button"
            onClick={onOpenCheckout}
            className="inline-flex items-center gap-1 bg-white text-[#0F6E2E] hover:bg-neutral-100 px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition-colors"
          >
            <span>Checkout</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </motion.div>
  );
}
