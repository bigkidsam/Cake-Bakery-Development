'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface CakeLoaderProps {
  label?: string;
  compact?: boolean;
}

/** Live animated cake-themed loading indicator with flickering candle, rising steam, and bouncing tiers. */
export default function CakeLoader({
  label = 'Freshly baking your cakes...',
  compact = false,
}: CakeLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center text-center ${
        compact ? 'py-6 gap-2.5' : 'py-14 gap-4'
      }`}
    >
      <div className={`relative ${compact ? 'w-20 h-20' : 'w-28 h-28'}`}>
        {/* Soft Pulsing Glow */}
        <motion.div
          animate={{ scale: [0.92, 1.08, 0.92], opacity: [0.45, 0.85, 0.45] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-2 rounded-full bg-gradient-to-br from-[#FAD7E5] via-[#FEF3C7] to-[#E9DDFB] blur-md"
        />

        <svg
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10 w-full h-full overflow-visible"
          aria-hidden="true"
        >
          {/* Orbiting Sprinkles */}
          <motion.circle
            cx="22"
            cy="52"
            r="3"
            fill="#F472B6"
            animate={{ y: [0, -8, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="98"
            cy="48"
            r="3"
            fill="#FBBF24"
            animate={{ y: [0, -9, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          />
          <motion.circle
            cx="88"
            cy="28"
            r="2.5"
            fill="#60A5FA"
            animate={{ y: [0, -6, 0], opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
          />

          {/* Bouncing 2-Tier Cake */}
          <motion.g
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Cake Stand */}
            <rect x="26" y="92" width="68" height="4.5" rx="2.25" fill="#D97706" />
            <path d="M53 96.5 H67 L64.5 104 H55.5 Z" fill="#B45309" />
            <rect x="44" y="103.5" width="32" height="3.5" rx="1.75" fill="#D97706" />

            {/* Bottom Tier */}
            <rect x="31" y="70" width="58" height="22" rx="5" fill="#F472B6" />
            {/* Cream Drip */}
            <path
              d="M31 71 H89 V76 C85 81, 80 81, 76 76 C72 82, 67 82, 63 76 C59 81, 54 81, 50 76 C46 82, 41 82, 37 76 C34 80, 31 78, 31 76 Z"
              fill="#FFFDF9"
            />

            {/* Top Tier */}
            <rect x="41" y="51" width="38" height="19" rx="4.5" fill="#FDE68A" />
            <path
              d="M41 52 H79 V56 C76 60, 71 60, 68 56 C65 61, 60 61, 57 56 C54 60, 49 60, 46 56 C43 59, 41 57, 41 56 Z"
              fill="#FB7185"
            />

            {/* Candle */}
            <rect x="57.5" y="38" width="5" height="13" rx="2" fill="#FFFFFF" stroke="#F472B6" strokeWidth="1.2" />

            {/* Flickering Flame */}
            <motion.path
              d="M60 22 C60 22 65 28.5 65 32.2 C65 35 62.8 37 60 37 C57.2 37 55 35 55 32.2 C55 28.5 60 22 60 22 Z"
              fill="#F59E0B"
              animate={{ scale: [0.9, 1.15, 0.95, 1.1, 0.9], rotate: [-3, 3, -2, 2, -3] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
              style={{ originX: '60px', originY: '36px' }}
            />
            <circle cx="60" cy="32.5" r="2.2" fill="#FEF08A" />
          </motion.g>
        </svg>
      </div>

      <motion.p
        animate={{ opacity: [0.65, 1, 0.65] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        className="text-xs sm:text-sm font-semibold text-[#30251F]"
      >
        {label}
      </motion.p>
    </div>
  );
}
