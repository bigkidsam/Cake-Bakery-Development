'use client';

import React from 'react';
import { Check } from 'lucide-react';

export interface CakeColorOption {
  id: string;
  label: string;
  hex: string;
  darkCheck?: boolean;
  keywords: string[];
}

export const CAKE_COLORS: CakeColorOption[] = [
  { id: 'pink', label: 'Pink', hex: '#DF9FA8', keywords: ['pink', 'blush', 'rose', 'strawberry', 'unicorn', 'butterfly'] },
  { id: 'white', label: 'White', hex: '#ECEAE4', darkCheck: true, keywords: ['white', 'vanilla', 'pearl', 'cream'] },
  { id: 'blue', label: 'Sky Blue', hex: '#88B6DE', keywords: ['blue', 'sky', 'panda'] },
  { id: 'chocolate', label: 'Chocolate', hex: '#492D21', keywords: ['chocolate', 'truffle', 'fudge', 'mocha', 'biscoff'] },
  { id: 'gold', label: 'Buttercream', hex: '#E4CD92', darkCheck: true, keywords: ['butterscotch', 'pineapple', 'gold', 'mango', 'caramel'] },
  { id: 'black', label: 'Dark Cocoa', hex: '#232121', keywords: ['dark', 'oreo', 'black'] },
  { id: 'lavender', label: 'Lavender', hex: '#B7B1CC', keywords: ['lavender', 'purple', 'butterfly', 'lilac'] },
  { id: 'red', label: 'Red Velvet', hex: '#B63E29', keywords: ['red', 'velvet', 'cherry'] },
];

interface CakeColorPickerProps {
  selectedIds: string[];
  onToggle: (colorId: string) => void;
}

/** SKIMS-style circular color swatch grid for cake themes and filters. */
export function CakeColorPicker({ selectedIds, onToggle }: CakeColorPickerProps) {
  return (
    <div className="grid grid-cols-4 gap-3">
      {CAKE_COLORS.map((color) => {
        const isSelected = selectedIds.includes(color.id);
        return (
          <button
            key={color.id}
            type="button"
            onClick={() => onToggle(color.id)}
            className="flex flex-col items-center gap-1.5 group"
          >
            <span
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                isSelected ? 'bg-transparent' : 'bg-[#F5F4F2] group-hover:bg-neutral-200/70'
              }`}
            >
              <span
                className={`rounded-full flex items-center justify-center transition-all ${
                  isSelected ? 'w-11 h-11 shadow-sm' : 'w-7 h-7'
                }`}
                style={{ backgroundColor: color.hex }}
              >
                {isSelected && (
                  <Check
                    className={`w-4 h-4 stroke-[2.5] ${
                      color.darkCheck ? 'text-[#30251F]' : 'text-white'
                    }`}
                  />
                )}
              </span>
            </span>
            <span className="text-[11px] font-medium text-neutral-600 text-center leading-tight">
              {color.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
