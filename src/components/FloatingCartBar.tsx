'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, ArrowRight, Sparkles } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { CartItem } from './CakeCustomizerModal';

interface FloatingCartBarProps {
  items: CartItem[];
  onOpenCheckout: () => void;
  onOpenCart: () => void;
  selectedZone: string | null;
}

export default function FloatingCartBar({
  items,
  onOpenCheckout,
  onOpenCart,
  selectedZone,
}: FloatingCartBarProps) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.totalPrice, 0);

  return (
    <AnimatePresence>
      {itemCount > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', damping: 26, stiffness: 280 }}
          className="fixed bottom-4 inset-x-0 z-40 px-3 sm:px-6 pointer-events-none"
        >
          <div className="max-w-2xl mx-auto bg-slate-950/90 backdrop-blur-2xl border border-white/15 text-white rounded-3xl p-3 sm:p-4 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] flex items-center justify-between gap-3 pointer-events-auto ring-1 ring-white/10">
            {/* Left Info: Tap opens cart */}
            <button
              onClick={onOpenCart}
              className="flex items-center gap-3 text-left pl-1 group"
            >
              <div className="relative w-11 h-11 rounded-2xl bg-bakery-600 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform shrink-0">
                <ShoppingBag className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 bg-white text-bakery-950 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow">
                  {itemCount}
                </span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm sm:text-base font-black font-sans tracking-tight">
                    {formatPrice(totalAmount)}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-500/30">
                    100% Veg
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-1">
                  {selectedZone ? `Slot delivery to ${selectedZone}` : 'Delivering in 3-hr slots'}
                </p>
              </div>
            </button>

            {/* Right Action: Directly triggers Slot & Checkout */}
            <motion.button
              whileTap={{ scale: 0.96 }}
              whileHover={{ scale: 1.02 }}
              onClick={onOpenCheckout}
              className="bg-gradient-to-r from-bakery-500 to-bakery-600 hover:from-bakery-600 hover:to-bakery-700 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-2xl text-xs sm:text-sm font-bold shadow-lg shadow-bakery-600/30 flex items-center gap-2 shrink-0 transition-all"
            >
              <Sparkles className="w-4 h-4 text-amber-300 hidden sm:inline" />
              <span>Checkout Slot</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
