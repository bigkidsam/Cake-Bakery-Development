'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface LiveOrder3DIconProps {
  status: string;
}

/**
 * Glossy 3D-styled animated SVG icons for every live order stage in FloatingCartBar.
 */
export default function LiveOrder3DIcon({ status }: LiveOrder3DIconProps) {
  switch (status) {
    case 'PENDING':
    case 'ORDER_PLACED':
      // 3D Glossy Timer / Clock
      return (
        <motion.svg
          viewBox="0 0 48 48"
          className="w-8 h-8 drop-shadow-[0_4px_8px_rgba(251,191,36,0.45)]"
          animate={{ rotate: [-3, 3, -3] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <defs>
            <radialGradient id="clock3d" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="55%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </radialGradient>
            <radialGradient id="clockFace" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </radialGradient>
          </defs>
          {/* Top button */}
          <rect x="20" y="4" width="8" height="4" rx="2" fill="#FDE68A" />
          {/* 3D Outer Bezel */}
          <circle cx="24" cy="26" r="17" fill="url(#clock3d)" />
          {/* Inner Dial */}
          <circle cx="24" cy="26" r="13" fill="url(#clockFace)" />
          {/* Gloss highlight */}
          <ellipse cx="19" cy="18" rx="5" ry="2.2" fill="#FFFFFF" opacity="0.55" transform="rotate(-25 19 18)" />
          {/* Hour hand */}
          <line x1="24" y1="26" x2="24" y2="18" stroke="#92400E" strokeWidth="2.4" strokeLinecap="round" />
          {/* Animated Minute Hand */}
          <motion.line
            x1="24"
            y1="26"
            x2="31"
            y2="26"
            stroke="#EA580C"
            strokeWidth="2.2"
            strokeLinecap="round"
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '24px 26px' }}
          />
          <circle cx="24" cy="26" r="2.2" fill="#78350F" />
        </motion.svg>
      );

    case 'ORDER_CONFIRMED':
      // 3D Glossy Emerald Prep / Check Sphere
      return (
        <motion.svg
          viewBox="0 0 48 48"
          className="w-8 h-8 drop-shadow-[0_4px_8px_rgba(52,211,153,0.45)]"
          animate={{ scale: [1, 1.07, 1] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <defs>
            <radialGradient id="confirm3d" cx="32%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="50%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </radialGradient>
          </defs>
          <circle cx="24" cy="24" r="18" fill="url(#confirm3d)" />
          <ellipse cx="18" cy="14" rx="6" ry="2.5" fill="#FFFFFF" opacity="0.45" transform="rotate(-25 18 14)" />
          <path
            d="M16 24.5 L21.5 30 L33 18"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>
      );

    case 'BAKING':
      // 3D Warm Oven / Baking Cake with Rising Steam
      return (
        <motion.svg
          viewBox="0 0 48 48"
          className="w-8 h-8 drop-shadow-[0_4px_10px_rgba(244,114,182,0.45)]"
          animate={{ y: [0, -1.5, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <defs>
            <linearGradient id="oven3d" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F9A8D4" />
              <stop offset="55%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#881337" />
            </linearGradient>
            <radialGradient id="ovenGlow" cx="50%" cy="60%" r="60%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#F97316" />
            </radialGradient>
          </defs>
          {/* Rising Steam */}
          <motion.path
            d="M18 11 Q16 7 19 4"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="2"
            strokeLinecap="round"
            animate={{ y: [1, -3, 1], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
          <motion.path
            d="M24 10 Q22 6 25 3"
            fill="none"
            stroke="#FBCFE8"
            strokeWidth="2"
            strokeLinecap="round"
            animate={{ y: [0, -3.5, 0], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.8, delay: 0.3, repeat: Infinity }}
          />
          <motion.path
            d="M30 11 Q28 7 31 4"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="2"
            strokeLinecap="round"
            animate={{ y: [1, -3, 1], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.5, delay: 0.6, repeat: Infinity }}
          />
          {/* 3D Oven Body */}
          <rect x="8" y="14" width="32" height="27" rx="7" fill="url(#oven3d)" />
          {/* Warm Oven Window */}
          <rect x="13" y="21" width="22" height="14" rx="4" fill="url(#ovenGlow)" />
          {/* Rising Cake Inside */}
          <path d="M17 34 L17 29 Q24 25 31 29 L31 34 Z" fill="#7C2D12" />
          <path d="M17 29 Q24 26 31 29" fill="none" stroke="#FDE68A" strokeWidth="1.5" />
          {/* Knobs */}
          <circle cx="15" cy="17.5" r="1.4" fill="#FFFFFF" opacity="0.9" />
          <circle cx="24" cy="17.5" r="1.4" fill="#FFFFFF" opacity="0.9" />
          <circle cx="33" cy="17.5" r="1.4" fill="#FFFFFF" opacity="0.9" />
        </motion.svg>
      );

    case 'DECORATION':
      // 3D Frosted Cake Swirl + Twinkling Star
      return (
        <motion.svg
          viewBox="0 0 48 48"
          className="w-8 h-8 drop-shadow-[0_4px_10px_rgba(249,180,206,0.5)]"
          animate={{ rotate: [-3, 3, -3] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <defs>
            <linearGradient id="frost3d" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDF2F8" />
              <stop offset="50%" stopColor="#F472B6" />
              <stop offset="100%" stopColor="#BE185D" />
            </linearGradient>
            <linearGradient id="cupBase" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          {/* 3D Cupcake / Frosting Swirl */}
          <path d="M14 27 L17 41 Q24 43 31 41 L34 27 Z" fill="url(#cupBase)" />
          <path
            d="M11 27 C11 20, 17 17, 24 14 C31 17, 37 20, 37 27 C37 30, 11 30, 11 27 Z"
            fill="url(#frost3d)"
          />
          <ellipse cx="20" cy="21" rx="4" ry="1.8" fill="#FFFFFF" opacity="0.5" transform="rotate(-20 20 21)" />
          {/* Cherry / Sparkle Top */}
          <motion.circle
            cx="24"
            cy="11"
            r="3.5"
            fill="#FBBF24"
            animate={{ scale: [1, 1.25, 1] }}
            transition={{ duration: 1.4, repeat: Infinity }}
          />
        </motion.svg>
      );

    case 'QUALITY_CHECK':
      // 3D Sky-Blue Quality Seal / Badge
      return (
        <motion.svg
          viewBox="0 0 48 48"
          className="w-8 h-8 drop-shadow-[0_4px_8px_rgba(56,189,248,0.45)]"
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <defs>
            <radialGradient id="qc3d" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="55%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#0C4A6E" />
            </radialGradient>
          </defs>
          <path
            d="M24 5 L39 11 V23 C39 33 32 40 24 43 C16 40 9 33 9 23 V11 Z"
            fill="url(#qc3d)"
          />
          <path
            d="M18 24 L22.5 28.5 L31 19"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>
      );

    case 'READY_FOR_DISPATCH':
      // 3D Isometric Cake Gift Box
      return (
        <motion.svg
          viewBox="0 0 48 48"
          className="w-8 h-8 drop-shadow-[0_4px_8px_rgba(230,201,148,0.45)]"
          animate={{ y: [0, -2, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <defs>
            <linearGradient id="boxFront" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF7ED" />
              <stop offset="100%" stopColor="#FDBA74" />
            </linearGradient>
            <linearGradient id="boxLid" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F9B4CE" />
              <stop offset="100%" stopColor="#BE185D" />
            </linearGradient>
          </defs>
          {/* Box Body */}
          <rect x="10" y="20" width="28" height="21" rx="4" fill="url(#boxFront)" />
          {/* Lid */}
          <rect x="8" y="14" width="32" height="8" rx="3" fill="url(#boxLid)" />
          {/* Ribbon */}
          <rect x="21.5" y="14" width="5" height="27" fill="#BE185D" opacity="0.85" />
          {/* Bow */}
          <path d="M24 14 C18 7, 13 11, 19 14 Z" fill="#F9B4CE" />
          <path d="M24 14 C30 7, 35 11, 29 14 Z" fill="#F9B4CE" />
        </motion.svg>
      );

    case 'DISPATCHED':
    default:
      // 3D Delivery Van / Scooter Moving
      return (
        <motion.svg
          viewBox="0 0 48 48"
          className="w-8 h-8 drop-shadow-[0_4px_10px_rgba(52,211,153,0.5)]"
          animate={{ x: [-1.5, 2, -1.5] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
        >
          <defs>
            <linearGradient id="van3d" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6EE7B7" />
              <stop offset="55%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#065F46" />
            </linearGradient>
            <linearGradient id="cab3d" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F9B4CE" />
              <stop offset="100%" stopColor="#BE185D" />
            </linearGradient>
          </defs>
          {/* Speed lines */}
          <motion.line
            x1="2"
            y1="20"
            x2="8"
            y2="20"
            stroke="#A7F3D0"
            strokeWidth="2"
            strokeLinecap="round"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          />
          <motion.line
            x1="4"
            y1="26"
            x2="8"
            y2="26"
            stroke="#F9B4CE"
            strokeWidth="2"
            strokeLinecap="round"
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          />
          {/* Cargo Box */}
          <rect x="9" y="14" width="21" height="19" rx="4" fill="url(#van3d)" />
          {/* Front Cabin */}
          <path d="M30 19 H37 L42 25 V33 H30 Z" fill="url(#cab3d)" />
          {/* Windshield */}
          <path d="M32 21 H36 L39.5 25 H32 Z" fill="#E0F2FE" />
          {/* 3D Wheels */}
          <circle cx="16" cy="35" r="4.2" fill="#1F2937" stroke="#E5E7EB" strokeWidth="1.5" />
          <circle cx="35" cy="35" r="4.2" fill="#1F2937" stroke="#E5E7EB" strokeWidth="1.5" />
        </motion.svg>
      );
  }
}
