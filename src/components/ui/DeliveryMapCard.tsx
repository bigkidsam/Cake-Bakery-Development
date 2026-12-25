'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Home, Store, Truck, HelpCircle, LocateFixed, Phone, ExternalLink, User } from 'lucide-react';

interface DeliveryMapCardProps {
  customerName: string;
  locality: string;
  stageIdx: number; // 0: Placed, 1: Baking, 2: Dispatched, 3: Delivered
  assignedFleet?: string | null;
  riderName?: string | null;
  riderPhone?: string | null;
  trackingUrl?: string | null;
}

/** DoorDash-style stylized Lucknow delivery map with Kitchen, Rider, Home pins & Porter link. */
export default function DeliveryMapCard({
  customerName,
  locality,
  stageIdx,
  assignedFleet,
  riderName,
  riderPhone,
  trackingUrl,
}: DeliveryMapCardProps) {
  const statusHeadline =
    stageIdx >= 3
      ? `Delivered to ${customerName}`
      : stageIdx === 2
      ? `Heading to ${customerName}`
      : stageIdx === 1
      ? 'Baking fresh at Gomti Nagar Kitchen'
      : 'Order received at Anvika Bakers';

  const statusSub =
    stageIdx >= 3
      ? `Arrived at ${locality}, Lucknow`
      : stageIdx === 2
      ? `On the way to ${locality}, Lucknow`
      : 'Kitchen: Gomti Nagar, Lucknow • 3-hr fresh prep';

  // Rider coordinates along the route SVG (0..400 x 0..200)
  const riderPos =
    stageIdx >= 3
      ? { x: 96, y: 58 }
      : stageIdx === 2
      ? { x: 205, y: 112 }
      : { x: 304, y: 120 };

  return (
    <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm overflow-hidden">
      {/* Stylized Map Canvas */}
      <div className="relative h-56 sm:h-64 bg-[#F3EFE6] overflow-hidden">
        {/* Top Floating Controls */}
        <div className="absolute top-3.5 inset-x-3.5 z-20 flex items-center justify-between">
          <span className="bg-white/95 backdrop-blur-sm text-[#111111] text-[11px] font-bold px-3 py-1.5 rounded-full shadow-sm border border-neutral-200/70">
            Lucknow Live Route
          </span>
          <div className="flex items-center gap-2">
            <a
              href="tel:+919876543210"
              className="inline-flex items-center gap-1 bg-white/95 hover:bg-white text-[#111111] text-xs font-bold px-3 py-1.5 rounded-full shadow-sm border border-neutral-200/70"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Help</span>
            </a>
            <span className="w-8 h-8 rounded-full bg-white/95 text-[#111111] flex items-center justify-center shadow-sm border border-neutral-200/70">
              <LocateFixed className="w-4 h-4" />
            </span>
          </div>
        </div>

        {/* SVG Street Blocks + Route Path */}
        <svg
          viewBox="0 0 400 200"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Subtle Street Grid */}
          <g stroke="#E5DEC9" strokeWidth="4" fill="none">
            <path d="M0 40 L400 10" />
            <path d="M0 95 L400 65" />
            <path d="M0 155 L400 125" />
            <path d="M60 0 L90 200" />
            <path d="M155 0 L185 200" />
            <path d="M265 0 L295 200" />
            <path d="M345 0 L375 200" />
          </g>

          {/* Warm Building Blocks */}
          <g fill="#EAE2D3">
            <rect x="20" y="50" width="32" height="28" rx="4" />
            <rect x="108" y="45" width="36" height="34" rx="4" />
            <rect x="200" y="25" width="48" height="36" rx="4" />
            <rect x="115" y="112" width="42" height="30" rx="4" />
            <rect x="215" y="138" width="44" height="32" rx="4" />
            <rect x="310" y="72" width="30" height="32" rx="4" />
          </g>

          {/* Street Labels */}
          <text x="16" y="136" fill="#9C9283" fontSize="8" fontWeight="600">
            Gomti Nagar
          </text>
          <text x="278" y="168" fill="#9C9283" fontSize="8" fontWeight="600">
            {locality}
          </text>

          {/* Route Line (Kitchen -> Home) */}
          <path
            d="M 316 105 L 265 152 L 152 104 L 96 58"
            stroke="#111111"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>

        {/* Home Destination Map Pin */}
        <div
          className="absolute z-10 -translate-x-1/2 -translate-y-full"
          style={{ left: '24%', top: '31%' }}
        >
          <div className="relative flex flex-col items-center">
            <div className="w-9 h-9 rounded-full bg-[#111111] text-white flex items-center justify-center shadow-lg ring-2 ring-white">
              <Home className="w-4 h-4" />
            </div>
            <div className="w-2.5 h-2.5 bg-[#111111] rotate-45 -mt-1.5" />
          </div>
        </div>

        {/* Kitchen Origin Map Pin */}
        <div
          className="absolute z-10 -translate-x-1/2 -translate-y-full"
          style={{ left: '79%', top: '54%' }}
        >
          <div className="relative flex flex-col items-center">
            <div className="w-9 h-9 rounded-full bg-[#111111] text-white flex items-center justify-center shadow-lg ring-2 ring-white">
              <Store className="w-4 h-4" />
            </div>
            <div className="w-2.5 h-2.5 bg-[#111111] rotate-45 -mt-1.5" />
          </div>
        </div>

        {/* Live Animated Rider Pin */}
        <motion.div
          animate={{
            left: `${(riderPos.x / 400) * 100}%`,
            top: `${(riderPos.y / 200) * 100}%`,
          }}
          transition={{ type: 'spring', stiffness: 120, damping: 18 }}
          className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
        >
          <div className="relative flex items-center justify-center">
            {stageIdx === 2 && (
              <span className="absolute w-11 h-11 rounded-full bg-[#DC2626]/30 animate-ping" />
            )}
            <div className="w-9 h-9 rounded-full bg-[#DC2626] text-white flex items-center justify-center shadow-xl ring-2 ring-white">
              <Truck className="w-4 h-4" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Heading Summary */}
      <div className="p-4 sm:p-5 space-y-3 bg-white">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#111111]">{statusHeadline}</h3>
            <p className="text-xs text-neutral-500 mt-0.5">{statusSub}</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#EAF6EE] text-[#15803D] text-xs font-bold shrink-0">
            {stageIdx >= 3 ? 'Arrived' : stageIdx === 2 ? 'On the way' : 'In Kitchen'}
          </span>
        </div>

        {/* Porter / Own Rider Assignment Bar */}
        {(riderName || assignedFleet || trackingUrl) && (
          <div className="pt-3 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-neutral-100 text-[#111111] flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#111111]">
                  {riderName || 'Delivery Partner Assigned'}
                </p>
                <p className="text-[11px] text-neutral-500">
                  {assignedFleet || 'Anvika Express'}{riderPhone ? ` • ${riderPhone}` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {riderPhone && (
                <a
                  href={`tel:${riderPhone}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-[#111111] text-xs font-semibold transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Rider</span>
                </a>
              )}
              {trackingUrl && (
                <a
                  href={trackingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#111111] hover:bg-black text-white text-xs font-bold transition-colors"
                >
                  <span>Track Live on {assignedFleet || 'Porter'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
