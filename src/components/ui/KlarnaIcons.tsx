'use client';

import React from 'react';

export function ShopBagIcon({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="sb-bg" cx="32%" cy="25%" r="72%">
          <stop offset="0%" stopColor="#FFE4EF" />
          <stop offset="55%" stopColor="#F9A8D4" />
          <stop offset="100%" stopColor="#DB2777" />
        </radialGradient>
        <linearGradient id="sb-bag" x1="12" y1="14" x2="28" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F472B6" />
          <stop offset="100%" stopColor="#9D174D" />
        </linearGradient>
      </defs>
      <ellipse cx="20" cy="35" rx="11" ry="2.2" fill="#831843" fillOpacity="0.18" />
      <circle cx="20" cy="19" r="15.5" fill="url(#sb-bg)" />
      <ellipse cx="14.5" cy="10.5" rx="5.5" ry="2.3" transform="rotate(-22 14.5 10.5)" fill="#FFFFFF" fillOpacity="0.45" />
      <path d="M14.5 16C14.5 12.9 16.9 10.5 20 10.5C23.1 10.5 25.5 12.9 25.5 16" stroke="#831843" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="11.5" y="15.5" width="17" height="13.5" rx="4" fill="url(#sb-bag)" />
      <path d="M12.5 17.5C12.5 16.7 13.2 16 14 16H26C26.8 16 27.5 16.7 27.5 17.5" stroke="#FBCFE8" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="16.5" cy="21" r="1.5" fill="#FFF1F2" />
      <circle cx="23.5" cy="21" r="1.5" fill="#FFF1F2" />
    </svg>
  );
}

export function StudioStoreIcon({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="st-wall" x1="8" y1="15" x2="32" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id="st-roof" x1="6" y1="7" x2="34" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>
      <ellipse cx="20" cy="35.5" rx="13" ry="2.2" fill="#064E3B" fillOpacity="0.2" />
      <rect x="7" y="15" width="26" height="17" rx="3.5" fill="url(#st-wall)" />
      <rect x="16" y="21.5" width="8" height="10.5" rx="2" fill="#064E3B" />
      <path d="M5.5 11.5C5.5 9.6 7 8 9 8H31C33 8 34.5 9.6 34.5 11.5V15.5C34.5 17.4 33 19 31 19H9C7 19 5.5 17.4 5.5 15.5V11.5Z" fill="url(#st-roof)" />
      <rect x="11" y="8" width="4.5" height="11" fill="#065F46" fillOpacity="0.45" />
      <rect x="24.5" y="8" width="4.5" height="11" fill="#065F46" fillOpacity="0.45" />
      <path d="M8 10.2H32" stroke="#D1FAE5" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.7" />
    </svg>
  );
}

export function DeliveryTruckIcon({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="dt-box" x1="5" y1="10" x2="24" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="55%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="dt-cab" x1="24" y1="14" x2="35" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>
      <ellipse cx="20" cy="34.5" rx="14" ry="2.2" fill="#78350F" fillOpacity="0.2" />
      <rect x="5" y="11" width="19" height="15.5" rx="3.5" fill="url(#dt-box)" />
      <path d="M7.5 13.5H21.5" stroke="#FFFBEB" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.85" />
      <path d="M24 15.5H30.2C31.7 15.5 33 16.4 33.5 17.8L35 22.2V26.5H24V15.5Z" fill="url(#dt-cab)" />
      <rect x="26" y="17.5" width="5.2" height="4.2" rx="1.2" fill="#FEF3C7" />
      <circle cx="12.5" cy="27.5" r="3.6" fill="#451A03" />
      <circle cx="29" cy="27.5" r="3.6" fill="#451A03" />
      <circle cx="12.5" cy="27.5" r="1.5" fill="#FDE68A" />
      <circle cx="29" cy="27.5" r="1.5" fill="#FDE68A" />
    </svg>
  );
}

export function DealsTagIcon({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="tg-grad" x1="8" y1="8" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="50%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <ellipse cx="20" cy="35" rx="10" ry="2" fill="#1E3A8A" fillOpacity="0.2" />
      <path
        d="M9 19L19 9C19.8 8.2 21 7.7 22.2 7.7H29C30.9 7.7 32.5 9.3 32.5 11.2V18C32.5 19.2 32 20.4 31.2 21.2L21.2 31.2C19.5 32.9 16.8 32.9 15.1 31.2L9 25.1C7.3 23.4 7.3 20.7 9 19Z"
        fill="url(#tg-grad)"
      />
      <path d="M18 11L29 10.5" stroke="#EFF6FF" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.7" />
      <circle cx="26.5" cy="13.5" r="2.6" fill="#1E3A8A" />
      <circle cx="26.5" cy="13.5" r="1" fill="#DBEAFE" />
    </svg>
  );
}

export function SavedRibbonIcon({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="sv-rib" x1="11" y1="6" x2="29" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EDE9FE" />
          <stop offset="50%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
      </defs>
      <ellipse cx="20" cy="35.5" rx="9" ry="2" fill="#4C1D95" fillOpacity="0.2" />
      <path
        d="M11 8.5C11 7.1 12.1 6 13.5 6H26.5C27.9 6 29 7.1 29 8.5V32.5L20 27L11 32.5V8.5Z"
        fill="url(#sv-rib)"
      />
      <path d="M13.5 8.5H26.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.75" />
      <path
        d="M25.5 16.5C25.5 14.6 24 13.2 22.2 13.2C21.1 13.2 20.1 13.8 19.5 14.7C18.9 13.8 17.9 13.2 16.8 13.2C15 13.2 13.5 14.6 13.5 16.5C13.5 19.8 19.5 23.2 19.5 23.2C19.5 23.2 25.5 19.8 25.5 16.5Z"
        fill="#4C1D95"
      />
    </svg>
  );
}

export function GiftBoxIcon({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="gb-body" x1="7" y1="14" x2="29" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C4B5FD" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
      </defs>
      <ellipse cx="18" cy="32.5" rx="10" ry="1.8" fill="#4C1D95" fillOpacity="0.2" />
      <rect x="7" y="14.5" width="22" height="15" rx="3.5" fill="url(#gb-body)" />
      <rect x="5.5" y="11" width="25" height="5.5" rx="2.2" fill="#5B21B6" />
      <rect x="16" y="11" width="4" height="18.5" fill="#EDE9FE" />
      <path d="M18 11C15 11 12.5 8.8 13.6 6.8C14.7 4.8 18 7.5 18 11Z" fill="#7C3AED" />
      <path d="M18 11C21 11 23.5 8.8 22.4 6.8C21.3 4.8 18 7.5 18 11Z" fill="#A78BFA" />
    </svg>
  );
}

export function CakeBadgeIcon({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="cb-bot" x1="7" y1="19" x2="29" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F9A8D4" />
          <stop offset="100%" stopColor="#DB2777" />
        </linearGradient>
        <linearGradient id="cb-top" x1="10" y1="12" x2="26" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <ellipse cx="18" cy="33" rx="11" ry="1.8" fill="#92400E" fillOpacity="0.2" />
      <rect x="7" y="19" width="22" height="9.5" rx="3" fill="url(#cb-bot)" />
      <rect x="10.5" y="12.5" width="15" height="7" rx="2.5" fill="url(#cb-top)" />
      <rect x="16.5" y="7" width="3" height="5.5" rx="1.2" fill="#FB7185" />
      <circle cx="18" cy="5.5" r="2.2" fill="#F59E0B" />
      <circle cx="18" cy="5.5" r="1" fill="#FEF08A" />
      <rect x="5" y="28" width="26" height="3" rx="1.5" fill="#D97706" />
    </svg>
  );
}

export function SlotCheckIcon({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="sc-body" x1="6" y1="8" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      <ellipse cx="18" cy="33" rx="10" ry="1.8" fill="#064E3B" fillOpacity="0.2" />
      <rect x="6" y="8" width="24" height="21" rx="5" fill="url(#sc-body)" />
      <rect x="6" y="8" width="24" height="6.5" rx="3.5" fill="#047857" />
      <path d="M13 20.5L16.5 24L23.5 16.5" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
