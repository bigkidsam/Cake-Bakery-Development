import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

// Eligible Lucknow East & Trans-Gomti Pin codes and localities
export const LUCKNOW_ZONES = [
  { name: 'Gomti Nagar', pincode: '226010', estimatedHours: 2, isFree: true },
  { name: 'Gomti Nagar Extension', pincode: '226028', estimatedHours: 2.5, isFree: true },
  { name: 'Indira Nagar', pincode: '226016', estimatedHours: 2.5, isFree: true },
  { name: 'Chinhat', pincode: '226028', estimatedHours: 3, isFree: true },
  { name: 'Mahanagar', pincode: '226006', estimatedHours: 3.5, isFree: false },
  { name: 'Hazratganj', pincode: '226001', estimatedHours: 3.5, isFree: false },
];

export function isLucknowZoneEligible(pincodeOrName: string) {
  const query = pincodeOrName.trim().toLowerCase();
  return LUCKNOW_ZONES.some(
    (z) => z.pincode === query || z.name.toLowerCase().includes(query)
  );
}

export const DELIVERY_SLOTS = [
  "10:00 AM - 1:00 PM",
  "2:00 PM - 5:00 PM",
  "6:00 PM - 9:00 PM",
];
