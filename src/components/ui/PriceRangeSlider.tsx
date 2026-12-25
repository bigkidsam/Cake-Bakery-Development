'use client';

import React from 'react';

interface PriceRangeSliderProps {
  minLimit?: number;
  maxLimit?: number;
  step?: number;
  minValue: number;
  maxValue: number;
  onChange: (nextMin: number, nextMax: number) => void;
}

/** Klarna-style dual-thumb price range slider with mint distribution curve and synced ₹ inputs. */
export default function PriceRangeSlider({
  minLimit = 300,
  maxLimit = 5000,
  step = 100,
  minValue,
  maxValue,
  onChange,
}: PriceRangeSliderProps) {
  const range = Math.max(1, maxLimit - minLimit);
  const leftPct = Math.max(0, Math.min(100, ((minValue - minLimit) / range) * 100));
  const rightPct = Math.max(0, Math.min(100, ((maxValue - minLimit) / range) * 100));

  const handleMinRange = (val: number) => {
    const clamped = Math.min(val, maxValue - step);
    onChange(Math.max(minLimit, clamped), maxValue);
  };

  const handleMaxRange = (val: number) => {
    const clamped = Math.max(val, minValue + step);
    onChange(minValue, Math.min(maxLimit, clamped));
  };

  // Smooth bell-shaped price distribution curve in 0..100 x 0..36 viewBox
  const curvePath =
    'M 0 36 C 10 35, 16 14, 26 8 C 36 2, 46 22, 58 31 C 70 35, 84 35, 100 36 Z';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-[#30251F]">Price</span>
        <span className="text-[11px] font-medium text-neutral-500">
          ₹{minValue} – ₹{maxValue}
        </span>
      </div>

      {/* Distribution Curve + Dual-Thumb Track */}
      <div className="relative pt-8 pb-2">
        {/* SVG Distribution Area */}
        <svg
          viewBox="0 0 100 36"
          preserveAspectRatio="none"
          className="w-full h-9 block pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <clipPath id="price-range-clip">
              <rect x={leftPct} y="0" width={Math.max(0, rightPct - leftPct)} height="36" />
            </clipPath>
          </defs>
          <path d={curvePath} fill="#EEF0F2" />
          <path d={curvePath} fill="#8CF0B0" clipPath="url(#price-range-clip)" />
        </svg>

        {/* Track */}
        <div className="relative h-1 bg-neutral-200 rounded-full">
          <div
            className="absolute h-1 bg-[#111111] rounded-full"
            style={{
              left: `${leftPct}%`,
              width: `${Math.max(0, rightPct - leftPct)}%`,
            }}
          />

          {/* Min Range Input */}
          <input
            type="range"
            min={minLimit}
            max={maxLimit}
            step={step}
            value={minValue}
            onChange={(e) => handleMinRange(Number(e.target.value))}
            aria-label="Minimum price"
            className="pointer-events-none appearance-none bg-transparent absolute inset-0 w-full h-1 -top-1.5 z-20 [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#111111] [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[#111111] [&::-moz-range-thumb]:cursor-pointer"
          />

          {/* Max Range Input */}
          <input
            type="range"
            min={minLimit}
            max={maxLimit}
            step={step}
            value={maxValue}
            onChange={(e) => handleMaxRange(Number(e.target.value))}
            aria-label="Maximum price"
            className="pointer-events-none appearance-none bg-transparent absolute inset-0 w-full h-1 -top-1.5 z-30 [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#111111] [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[#111111] [&::-moz-range-thumb]:cursor-pointer"
          />
        </div>
      </div>

      {/* Synced Min / Max Currency Inputs */}
      <div className="flex items-center gap-2 pt-1">
        <div className="flex-1 flex items-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-200 bg-white">
          <span className="text-xs font-semibold text-neutral-500">₹</span>
          <input
            type="number"
            min={minLimit}
            max={maxValue - step}
            step={step}
            value={minValue}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (!Number.isNaN(v)) onChange(Math.max(minLimit, Math.min(v, maxValue - step)), maxValue);
            }}
            aria-label="Minimum price input"
            className="w-full text-xs font-semibold text-[#111111] focus:outline-none bg-transparent"
          />
        </div>

        <span className="text-neutral-400 font-bold">–</span>

        <div className="flex-1 flex items-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-200 bg-white">
          <span className="text-xs font-semibold text-neutral-500">₹</span>
          <input
            type="number"
            min={minValue + step}
            max={maxLimit}
            step={step}
            value={maxValue}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (!Number.isNaN(v)) onChange(minValue, Math.min(maxLimit, Math.max(v, minValue + step)));
            }}
            aria-label="Maximum price input"
            className="w-full text-xs font-semibold text-[#111111] focus:outline-none bg-transparent"
          />
        </div>
      </div>
    </div>
  );
}
