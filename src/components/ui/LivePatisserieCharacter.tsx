'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LivePatisserieCharacterProps {
  /** Index to switch between characters (0: Whisking Bunny, 1: Happy Cake, 2: Sparkling Gift Box) */
  characterIndex?: number;
}

/**
 * Live animated patisserie mascots for the storefront editorial banner.
 */
export default function LivePatisserieCharacter({
  characterIndex = 0,
}: LivePatisserieCharacterProps) {
  const idx = ((characterIndex % 3) + 3) % 3;

  return (
    <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center select-none">
      <AnimatePresence mode="wait">
        {idx === 0 && (
          <motion.svg
            key="bunny-baker"
            viewBox="0 0 96 96"
            className="w-full h-full drop-shadow-md"
            initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.85, rotate: 6 }}
            transition={{ duration: 0.35 }}
          >
            {/* Chef Hat */}
            <motion.g
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path
                d="M32 30 C26 22, 34 12, 42 16 C46 10, 54 10, 58 16 C66 12, 72 22, 66 30 Z"
                fill="#FFFDF9"
                stroke="#E6B89C"
                strokeWidth="2"
              />
              <rect x="34" y="28" width="28" height="7" rx="3" fill="#F9B4CE" />
            </motion.g>

            {/* Bunny Ears */}
            <motion.ellipse
              cx="37"
              cy="32"
              rx="5"
              ry="11"
              fill="#FFF4EE"
              stroke="#E6B89C"
              strokeWidth="1.5"
              animate={{ rotate: [-6, -2, -6] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '37px 40px' }}
            />
            <motion.ellipse
              cx="59"
              cy="32"
              rx="5"
              ry="11"
              fill="#FFF4EE"
              stroke="#E6B89C"
              strokeWidth="1.5"
              animate={{ rotate: [6, 2, 6] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '59px 40px' }}
            />

            {/* Face */}
            <circle cx="48" cy="54" r="20" fill="#FFFDF9" stroke="#E6B89C" strokeWidth="2" />
            {/* Rosy Cheeks */}
            <circle cx="37" cy="57" r="3.5" fill="#F9B4CE" opacity="0.7" />
            <circle cx="59" cy="57" r="3.5" fill="#F9B4CE" opacity="0.7" />

            {/* Blinking Eyes */}
            <motion.g
              animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
              transition={{ duration: 3.4, repeat: Infinity, times: [0, 0.45, 0.5, 0.55, 1] }}
              style={{ transformOrigin: '48px 51px' }}
            >
              <circle cx="41" cy="51" r="2.4" fill="#2B121C" />
              <circle cx="55" cy="51" r="2.4" fill="#2B121C" />
            </motion.g>

            {/* Smile */}
            <path
              d="M44 58 Q48 62 52 58"
              fill="none"
              stroke="#493329"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Whisking Hand */}
            <motion.g
              animate={{ rotate: [-14, 14, -14] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '72px 72px' }}
            >
              <line x1="72" y1="74" x2="78" y2="56" stroke="#C5A477" strokeWidth="2.5" strokeLinecap="round" />
              <ellipse cx="79" cy="51" rx="4" ry="6" fill="none" stroke="#E6B89C" strokeWidth="1.8" />
            </motion.g>
          </motion.svg>
        )}

        {idx === 1 && (
          <motion.svg
            key="happy-cake"
            viewBox="0 0 96 96"
            className="w-full h-full drop-shadow-md"
            initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.85, rotate: 6 }}
            transition={{ duration: 0.35 }}
          >
            {/* Flickering Candle */}
            <rect x="45.5" y="18" width="5" height="14" rx="2" fill="#F9B4CE" />
            <motion.path
              d="M48 8 C52 13, 52 18, 48 19 C44 18, 44 13, 48 8 Z"
              fill="#FBBF24"
              animate={{ scale: [1, 1.18, 0.95, 1.12, 1], y: [0, -1, 0] }}
              transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '48px 18px' }}
            />

            {/* Top Tier */}
            <motion.g
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <rect x="28" y="32" width="40" height="20" rx="8" fill="#FFFDF9" stroke="#E6B89C" strokeWidth="2" />
              <path
                d="M28 38 Q35 45 41 38 Q48 45 55 38 Q62 45 68 38 L68 34 Q68 32 60 32 L36 32 Q28 32 28 34 Z"
                fill="#F9B4CE"
              />
            </motion.g>

            {/* Bottom Tier */}
            <rect x="20" y="50" width="56" height="26" rx="9" fill="#FCE7F3" stroke="#E6B89C" strokeWidth="2" />
            <path
              d="M20 56 Q29 63 38 56 Q48 63 58 56 Q67 63 76 56 L76 52 Q76 50 68 50 L28 50 Q20 50 20 52 Z"
              fill="#E6B89C"
            />

            {/* Cute Face on Cake */}
            <motion.g
              animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
              transition={{ duration: 3, repeat: Infinity, times: [0, 0.45, 0.5, 0.55, 1] }}
              style={{ transformOrigin: '48px 65px' }}
            >
              <circle cx="40" cy="65" r="2.3" fill="#2B121C" />
              <circle cx="56" cy="65" r="2.3" fill="#2B121C" />
            </motion.g>
            <path d="M44 70 Q48 74 52 70" fill="none" stroke="#493329" strokeWidth="2" strokeLinecap="round" />

            {/* Floating Sparkles */}
            <motion.circle
              cx="18"
              cy="30"
              r="2.5"
              fill="#FBBF24"
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.3, 0.8] }}
              transition={{ duration: 1.8, repeat: Infinity }}
            />
            <motion.circle
              cx="78"
              cy="28"
              r="2"
              fill="#F9B4CE"
              animate={{ opacity: [1, 0.3, 1], scale: [1.2, 0.8, 1.2] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </motion.svg>
        )}

        {idx === 2 && (
          <motion.svg
            key="sparkling-gift"
            viewBox="0 0 96 96"
            className="w-full h-full drop-shadow-md"
            initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.85, rotate: 6 }}
            transition={{ duration: 0.35 }}
          >
            {/* Floating Box */}
            <motion.g
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              {/* Ribbon Bow */}
              <path d="M48 26 C38 14, 28 22, 38 28 Z" fill="#F9B4CE" stroke="#FFFDF9" strokeWidth="1.5" />
              <path d="M48 26 C58 14, 68 22, 58 28 Z" fill="#F9B4CE" stroke="#FFFDF9" strokeWidth="1.5" />

              {/* Box Lid */}
              <rect x="22" y="28" width="52" height="12" rx="4" fill="#FFFDF9" stroke="#E6B89C" strokeWidth="2" />
              {/* Box Body */}
              <rect x="25" y="40" width="46" height="36" rx="7" fill="#FFF4EE" stroke="#E6B89C" strokeWidth="2" />
              {/* Vertical Ribbon */}
              <rect x="44" y="28" width="8" height="48" fill="#F9B4CE" opacity="0.85" />

              {/* Smiling Face */}
              <circle cx="37" cy="56" r="2.2" fill="#2B121C" />
              <circle cx="59" cy="56" r="2.2" fill="#2B121C" />
              <path d="M44 62 Q48 66 52 62" fill="none" stroke="#493329" strokeWidth="2" strokeLinecap="round" />
            </motion.g>

            {/* Stars */}
            <motion.path
              d="M18 42 L20 46 L24 48 L20 50 L18 54 L16 50 L12 48 L16 46 Z"
              fill="#FBBF24"
              animate={{ scale: [0.8, 1.25, 0.8], opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              style={{ transformOrigin: '18px 48px' }}
            />
            <motion.path
              d="M78 24 L80 28 L84 30 L80 32 L78 36 L76 32 L72 30 L76 28 Z"
              fill="#F9B4CE"
              animate={{ scale: [1.2, 0.8, 1.2], opacity: [1, 0.5, 1] }}
              transition={{ duration: 1.9, repeat: Infinity }}
              style={{ transformOrigin: '78px 30px' }}
            />
          </motion.svg>
        )}
      </AnimatePresence>
    </div>
  );
}
