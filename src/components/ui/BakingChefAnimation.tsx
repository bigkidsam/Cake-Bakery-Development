'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface BakingChefAnimationProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/** Live animated baking chef decorating a cake with rising steam and sparkles. */
export default function BakingChefAnimation({
  size = 'md',
  className = '',
}: BakingChefAnimationProps) {
  const dims =
    size === 'sm'
      ? 'w-14 h-14'
      : size === 'lg'
      ? 'w-36 h-36 sm:w-44 sm:h-44'
      : 'w-24 h-24 sm:w-28 sm:h-28';

  return (
    <div className={`relative select-none ${dims} ${className}`}>
      <svg
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
        aria-label="Live baking chef decorating cake"
      >
        {/* Warm Glow Backdrop */}
        <circle cx="80" cy="84" r="64" fill="#FFF7ED" fillOpacity="0.16" />

        {/* Rising Steam / Aroma Wisps */}
        <motion.path
          d="M95 76 C92 68, 99 63, 95 55"
          stroke="#FDE68A"
          strokeWidth="2.5"
          strokeLinecap="round"
          animate={{ y: [0, -10, -16], opacity: [0, 0.9, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
        />
        <motion.path
          d="M110 73 C107 65, 114 60, 110 52"
          stroke="#FBCFE8"
          strokeWidth="2.5"
          strokeLinecap="round"
          animate={{ y: [0, -10, -16], opacity: [0, 0.9, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut', delay: 0.9 }}
        />

        {/* Chef Character (Gentle Bobbing) */}
        <motion.g
          animate={{ y: [0, -2.5, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Chef Body / Apron */}
          <path
            d="M32 132 C32 106, 46 95, 62 95 C78 95, 90 106, 90 132 Z"
            fill="#FFFFFF"
          />
          {/* Apron Pocket & Accent */}
          <path
            d="M46 112 H76 V132 H46 Z"
            fill="#F9B4CE"
            fillOpacity="0.35"
          />
          <path d="M52 96 L61 106 L70 96" stroke="#4D081D" strokeWidth="2.2" strokeLinecap="round" />

          {/* Chef Head */}
          <circle cx="61" cy="76" r="17" fill="#F6C8A5" />
          {/* Rosy Cheeks */}
          <circle cx="52" cy="79" r="2.6" fill="#F48FB1" fillOpacity="0.7" />
          <circle cx="70" cy="79" r="2.6" fill="#F48FB1" fillOpacity="0.7" />
          {/* Eyes & Smile */}
          <circle cx="55.5" cy="74" r="1.8" fill="#1F2937" />
          <circle cx="66.5" cy="74" r="1.8" fill="#1F2937" />
          <path
            d="M56.5 81 Q61 85.5 65.5 81"
            stroke="#1F2937"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Chef Toque Hat */}
          <path
            d="M45 62 C41 53, 47 43, 55 45 C57 38, 66 38, 68 45 C76 43, 81 53, 77 62 Z"
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth="1.5"
          />
          <rect x="46" y="59" width="30" height="6" rx="2" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.2" />

          {/* Animated Piping Arm */}
          <motion.g
            style={{ originX: '74px', originY: '104px' }}
            animate={{ rotate: [-7, 9, -7] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M74 104 L95 93"
              stroke="#F6C8A5"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            {/* Piping Bag */}
            <path d="M88 86 L104 94 L95 99 Z" fill="#F472B6" />
            <circle cx="105" cy="95" r="2" fill="#FFF1F2" />
          </motion.g>
        </motion.g>

        {/* Cake on Stand */}
        <g>
          {/* Stand */}
          <rect x="82" y="130" width="56" height="4" rx="2" fill="#FCD34D" />
          <path d="M104 134 H116 L114 142 H106 Z" fill="#F59E0B" />
          <rect x="97" y="141" width="26" height="3" rx="1.5" fill="#FCD34D" />

          {/* Bottom Cake Tier */}
          <rect x="88" y="112" width="44" height="18" rx="4" fill="#F9A8D4" />
          {/* Frosting Drips */}
          <path
            d="M88 113 H132 V117 C129 121, 125 121, 122 117 C119 122, 115 122, 112 117 C109 121, 105 121, 102 117 C99 122, 95 122, 92 117 C90 120, 88 118, 88 117 Z"
            fill="#FFFFFF"
          />

          {/* Top Cake Tier */}
          <rect x="95" y="97" width="30" height="15" rx="3.5" fill="#FDE68A" />
          <path
            d="M95 98 H125 V102 C122 105, 118 105, 115 102 C112 106, 108 106, 105 102 C102 105, 98 105, 95 102 Z"
            fill="#F472B6"
          />
          {/* Cherry / Topper */}
          <circle cx="110" cy="94" r="3.5" fill="#EF4444" />
        </g>

        {/* Twinkling Sparkles */}
        <motion.path
          d="M36 52 L38 46 L40 52 L46 54 L40 56 L38 62 L36 56 L30 54 Z"
          fill="#FDE047"
          animate={{ scale: [0.7, 1.2, 0.7], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          style={{ originX: '38px', originY: '54px' }}
        />
        <motion.path
          d="M132 62 L133.5 57 L135 62 L140 63.5 L135 65 L133.5 70 L132 65 L127 63.5 Z"
          fill="#FDE047"
          animate={{ scale: [1.1, 0.7, 1.1], opacity: [1, 0.4, 1] }}
          transition={{ duration: 2.1, repeat: Infinity, delay: 0.5 }}
          style={{ originX: '133.5px', originY: '63.5px' }}
        />
      </svg>
    </div>
  );
}
